# TransLink – Continuous Integration and Continuous Deployment (CI/CD)

## 1. Introduction

TransLink uses GitHub Actions to automate code quality verification, automated testing, production builds, and deployment.

The CI/CD pipeline helps the development team identify problems early and maintain a consistent application build.

## 2. CI/CD Tools and Technologies

| Tool           | Purpose                                |
| -------------- | -------------------------------------- |
| GitHub Actions | Automates the CI/CD workflow           |
| Node.js 22     | Provides the JavaScript runtime        |
| npm            | Installs project dependencies          |
| ESLint         | Checks code quality                    |
| Vitest         | Executes automated tests               |
| Vite           | Builds the production application      |
| Netlify CLI    | Deploys the application                |
| GitHub Secrets | Stores deployment credentials securely |

## 3. Workflow Configuration

The workflow is defined in:

`.github/workflows/ci.yml`

It is triggered by:

- Push events to repository branches.
- Pull requests targeting the `main` branch.

## 4. Continuous Integration (CI)

The first job is named `test-and-build`.

It runs on an Ubuntu environment and performs the following steps:

### 4.1 Repository Checkout

GitHub Actions downloads the repository source code using `actions/checkout@v4`.

### 4.2 Node.js Configuration

The workflow configures Node.js version 22 using `actions/setup-node@v4`.

### 4.3 Dependency Installation

The workflow installs project dependencies using:

```bash
npm ci --include=dev
```

This ensures development dependencies, including testing and linting tools, are installed.

### 4.4 Code Quality Verification

The workflow executes:

```bash
npm run lint
```

ESLint checks JavaScript and React source files for code-quality issues.

### 4.5 Automated Testing

The workflow executes:

```bash
npm run test:run
```

Vitest runs the automated tests defined in the project.

### 4.6 Production Build

The workflow executes:

```bash
npm run build
```

Vite generates the production application in the `dist/` directory.

### 4.7 Build Artifact Upload

The production build is uploaded using `actions/upload-artifact@v4`.

Artifact name:

`translink-production-build`

The artifact is retained for one day and is used by the deployment job.

## 5. Continuous Deployment (CD)

The second job is named `deploy`.

It depends on the successful completion of `test-and-build`.

Deployment runs only when the workflow is triggered by a push to the `main` branch.

### Deployment steps

1. Download the successful production build.
2. Verify access to the Netlify account.
3. Deploy the production application using Netlify CLI.

Deployment command:

```bash
npx --yes netlify-cli deploy --prod --dir=dist --site="$NETLIFY_SITE_ID"
```

## 6. Secure Configuration

The workflow uses GitHub repository secrets to protect deployment credentials.

Required secrets:

- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID`

These values are accessed through GitHub Actions environment variables rather than being written directly into the source code.

## 7. Pipeline Execution and Verification

The team verifies pipeline execution through the GitHub Actions interface.

The expected successful CI process includes:

- Repository checkout.
- Node.js setup.
- Dependency installation.
- ESLint verification.
- Automated test execution.
- Production build.
- Artifact upload.

The deployment job should run after the CI job succeeds and a qualifying push to `main` occurs.

## 8. Deployment Troubleshooting

During deployment verification, the team encountered a Netlify CLI error:

`Project not found. Please rerun "netlify link".`

This indicates that the deployment command could not identify the configured Netlify project.

The workflow includes a Netlify account-access verification step to help distinguish account-access problems from project/site configuration problems.

The deployment issue remains under investigation and must be resolved before claiming successful automated deployment.

## 9. Conclusion

The TransLink project implements an automated GitHub Actions pipeline for code-quality checks, automated testing, production builds, and deployment preparation.

The pipeline supports a consistent development workflow and helps the team detect errors before production deployment.

The deployment stage is still being verified.
