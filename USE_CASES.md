# Milestone 2: Use Cases

## 1. Candidate Subscription
**Actor:** Job Seeker
**Description:** A user subscribes to alerts by defining their criteria.
**Flow:**
1. User submits name and preferences (e.g., "Python", "Remote").
2. System validates the input.
3. System saves the preferences as a "percolator query" in the database.

## 2. Job Matching (Reverse Search)
**Actor:** Recruiter / System
**Description:** A new job is posted, and the system finds matching candidates.
**Flow:**
1. Recruiter posts a job description.
2. System runs a `percolate` search using the job data as the document.
3. Elasticsearch returns IDs of users whose stored queries match the job.
4. System returns the list of users to notify.

## 3. System Initialization
**Actor:** Admin
**Description:** Setting up the index mapping.
**Flow:**
1. Admin triggers setup endpoint.
2. System deletes old indices.
3. System creates a new index with `percolator` mapping type.