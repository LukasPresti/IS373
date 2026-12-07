# IS373 — Your professional home on the web

Your first project in Content Management Systems is to begin building a personal web presence. Use AI to help develop it, Docker to run it consistently, and a discovery process to decide what it should communicate. You should be able to explain both your choices and the work behind them.

**This phase is discovery and the existing portfolio starter.** Content lives in local project files. A CMS, blog, QR-code integration, and additional publishing capabilities come later; they are not prerequisites for getting started.

## Start here

1. Read [The project and its purpose](docs/project-overview.md).
2. Set up Docker: [Mac](docs/setup-mac.md) or [Windows with WSL 2](docs/setup-windows.md).
3. Follow [Run the app](docs/run-the-app.md). Docker supplies Node.js; a separate Node installation is optional.
4. Work through [Discover your direction](docs/discovery.md), recording your own answers.
5. Use [Make this portfolio yours](docs/portfolio-starter.md) for your first small edits.

## Three parts of one project

| Part | Start with | What you should be able to explain |
| --- | --- | --- |
| AI-assisted development | [Working with AI](docs/working-with-ai.md) | What you asked for, what changed, how you checked it, and what you learned. |
| Docker and containerization | [Docker explained through this project](docs/docker-basics.md) | How your code, image, container, ports, and storage work together. |
| Your portfolio and message | [Discovery, design, and persuasion](docs/discovery.md) | Who you want to reach, what you offer, what evidence supports it, and the next action. |

## What is already here?

The application includes a homepage, About page, sample case-study pages, an interactive RAG Policy Assistant (`/rag`), four themes (Brutalist, Base, Swiss, Punk), and a theme studio. Its field guide covers Cialdini, illustrated design history, and brand archetypes. The archetype planner can download a working brief. Sample projects are teaching examples, not finished student work.

After starting the app, explore `/work`, `/rag`, `/about`, `/studio`, and `/learn`. Supplementary course guidance lives in the Markdown documents linked here, so you can read it before the app is running.

## Course Deliverables & Reference

- [Deliverable 1: Career research & portfolio plan](docs/career-research.md) — Employer research, role comparison, and portfolio design record.
- [Deliverable 2: Individual RAG application & technical research](docs/rag-technical-research.md) — Grounded policy assistant, 5-question evaluation suite, and keyword-weighted (TF-IDF) retrieval.
- [Peer review kit](docs/peer-review-kit.md) — Prompt to send a classmate for their AI agent, and how to record the result.
- [Deliverable 3: Shared group content system & problem research](docs/group-system-research.md) — Educational publishing pipeline, CI/CD automation, and Traefik deployment on blandbred.org.
- [Student discovery brief](docs/my-discovery-brief.md) — Lukas Presti's completed discovery brief.
- [Student discovery brief template](docs/discovery-brief-template.md) — copy and complete in your own words.
- [Project map and agent handoff](docs/project-map.md) — where to edit and how another agent can understand your work.
- [Development reference](docs/development.md) — checks, local Node workflow, and production Docker commands.
- [Long-term vision](docs/project-vision.md) — how the website, blog, GitHub, LinkedIn, QR code, and a later CMS can fit together.
- [Agent instructions](AGENTS.md) — repository conventions and current scope.

Begin with a running starter, a discovery brief, and one small change you understand. Expand the project as the course introduces new capabilities.
