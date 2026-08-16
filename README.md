# PortfolioForge AI

PortfolioForge AI is an AI-powered career portfolio platform designed to transform user resumes into structured portfolio data and render them into professional web pages.

## Architecture
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **MCP Server**: Model Context Protocol integration (future)
- **Containerization**: Docker & Docker Compose

## Tech Stack
- Frontend: `Next.js`, `Tailwind CSS`, `TypeScript`
- Backend: `Express`, `TypeScript`, `Node.js`
- Infrastructure: `Docker`, `AWS S3` (Planned), `AWS EC2` (Planned)
- Database: `Supabase (PostgreSQL)` (Planned)
- CI/CD: `GitHub Actions` (Planned)
- Automation: `Activepieces` (Planned)

## Local Development

Ensure you have Docker and Docker Compose installed.

To run the application locally:

```bash
docker-compose up --build
```

- Frontend is available at `http://localhost:3000`
- Backend API is available at `http://localhost:4000/api/health`

## Planned Integrations
- Supabase for Authentication and Database.
- AWS S3 for resume/asset storage.
- AWS EC2 for production deployments.
- GitHub Actions for CI/CD pipelines.
- Activepieces for automations.

## Future MCP Tools
An MCP server will be implemented in the `mcp-server` directory. It will provide tools for:
- Resume analysis and parsing.
- Portfolio data generation via LLMs.
- Internal service interactions.

## CI/CD Plan
We plan to use GitHub Actions for continuous integration (testing and linting) and continuous deployment (pushing to AWS EC2).
