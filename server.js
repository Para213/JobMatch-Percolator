const express = require('express');
const { Client } = require('@elastic/elasticsearch');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------
const PORT = 3000;
const INDEX_NAME = 'job_matches';

// Connect to Elasticsearch (Default local port is 9200)
const client = new Client({ 
    node: 'http://localhost:9200',
    // These options allow it to work even if you didn't set up SSL/Passwords
    tls: { rejectUnauthorized: false } 
});

// ------------------------------------------------------------------
// ROUTES
// ------------------------------------------------------------------

// 1. SETUP: Create the Index with "Percolator" mapping
// Run this once to initialize the database structure.
app.post('/setup', async (req, res) => {
    try {
        // Delete index if it exists (so we can start fresh)
        const exists = await client.indices.exists({ index: INDEX_NAME });
        if (exists) {
            await client.indices.delete({ index: INDEX_NAME });
        }

        // Create the index with special mapping
        await client.indices.create({
            index: INDEX_NAME,
            mappings: {
                properties: {
                    // "query" is the special field where we save User Preferences
                    query: { type: 'percolator' },
                    // "title", "skills", "remote" are fields found in Jobs
                    title: { type: 'text' },
                    skills: { type: 'keyword' },
                    remote: { type: 'boolean' }
                }
            }
        });
        res.send(`Index '${INDEX_NAME}' created successfully with Percolator mapping.`);
    } catch (error) {
        console.error(error);
        res.status(500).send("Error setting up index: " + error.message);
    }
});

// 2. SUBSCRIBE: A User saves their search criteria
app.post('/subscribe', async (req, res) => {
    try {
        const { userName, desiredSkill, requiresRemote } = req.body;

        await client.index({
            index: INDEX_NAME,
            id: userName, // We use the name as the ID so one user = one subscription
            document: {
                // This is the Magic: We are saving a QUERY object into the database
                query: { 
                    bool: {
                        must: [
                            { term: { skills: desiredSkill } },
                            { term: { remote: requiresRemote } }
                        ]
                    }
                },
                // Metadata for display
                user_meta: {
                    name: userName,
                    skill: desiredSkill
                }
            }
        });
        res.send(`User '${userName}' subscribed! Looking for: ${desiredSkill} (Remote: ${requiresRemote})`);
    } catch (error) {
        console.error(error);
        res.status(500).send("Error subscribing: " + error.message);
    }
});

// 3. NEW JOB: The "Reverse Search"
// We send a Job Document, and Elastic tells us which Users match it.
app.post('/new-job', async (req, res) => {
    try {
        const { jobTitle, jobSkills, isRemote } = req.body;

        // Perform the Percolate Query
        const result = await client.search({
            index: INDEX_NAME,
            query: {
                percolate: {
                    field: 'query',
                    document: {
                        title: jobTitle,
                        skills: jobSkills,
                        remote: isRemote
                    }
                }
            }
        });

        // Extract the user IDs from the hits
        const notifiedUsers = result.hits.hits.map(hit => hit._id);

        res.json({
            status: "Job Processed",
            job: { jobTitle, jobSkills, isRemote },
            matched_count: notifiedUsers.length,
            users_to_notify: notifiedUsers
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error processing job: " + error.message);
    }
});

// Start the Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Ensure Elasticsearch is running on http://localhost:9200`);
});