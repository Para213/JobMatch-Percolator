# JobMatch - Reverse Search Engine

## Project Description
JobMatch is a recruitment tool utilizing the Elasticsearch **Percolator API**. Unlike traditional search engines where you search for documents, this project allows users to save their search criteria (e.g., "Remote", "Java") as stored queries. When a new job listing is added, it is "percolated" against the index to instantly find and notify all users whose criteria match the new document.

## Milestones
- [x] **Milestone 1:** Project Description & Git Setup
- [x] **Milestone 2:** Use Cases (Candidate Subscription, Job Matching)
- [x] **Milestone 3:** REST API Definition
- [x] **Milestone 4:** Elastic Mapping (Percolator Type)
- [x] **Milestone 5:** Implementation (Node.js + Elastic)
- [x] **Milestone 6:** Postman Testing

## How to Run
1.  Start Elasticsearch on port 9200.
2.  Run `npm install` to get dependencies.
3.  Run `node server.js` to start the server.

## API Endpoints
*   **POST /setup** - Initialize the index.
*   **POST /subscribe** - User subscribes to alerts.
*   **POST /new-job** - Check which users match a new job.