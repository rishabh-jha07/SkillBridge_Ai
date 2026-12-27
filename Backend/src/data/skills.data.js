/**
 * SkillBridge skill dictionary (taxonomy).
 *
 * Every skill has:
 *  - name      : the canonical (normalized) name shown in the UI
 *  - category  : the group used to organize results
 *  - aliases   : lowercase spellings/variations found in resumes and JDs
 *  - listTokens: (optional) short, case-sensitive names such as "C", "R" or "Go" that are only
 *                matched when they appear inside a comma/slash separated list, to avoid false
 *                positives like the English word "go"
 *  - families  : (optional) groups of closely related skills. If a JD asks for a skill the
 *                candidate does not have, but the candidate has another skill from the same
 *                family, it is counted as a PARTIAL match (e.g. JD wants PostgreSQL, resume has MySQL)
 *  - docs      : (optional) official learning resource
 *
 * To support a new skill, add one line here. No other code needs to change.
 */

const C = {
    LANG: "Programming Languages",
    FRONTEND: "Frontend Development",
    BACKEND: "Backend Frameworks",
    DB: "Databases",
    CLOUD: "Cloud & DevOps",
    DATA: "Data Science & AI",
    MOBILE: "Mobile Development",
    TESTING: "Testing",
    TOOLS: "Tools & Platforms",
    CONCEPTS: "Core Concepts & Practices",
}

const s = (name, category, aliases, extra = {}) => ({ name, category, aliases, ...extra })

const SKILLS = [
    // ── Programming languages ────────────────────────────────────────────────
    s("JavaScript", C.LANG, [ "javascript", "java script", "es6", "ecmascript", "vanilla js" ], { listTokens: [ "JS" ], families: [ "js-lang" ], docs: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" }),
    s("TypeScript", C.LANG, [ "typescript" ], { listTokens: [ "TS" ], families: [ "js-lang" ], docs: "https://www.typescriptlang.org/docs/handbook/intro.html" }),
    s("Python", C.LANG, [ "python", "python3" ], { docs: "https://docs.python.org/3/tutorial/" }),
    s("Java", C.LANG, [ "java", "core java", "java 8", "java 11", "java 17" ], { families: [ "jvm-lang" ], docs: "https://dev.java/learn/" }),
    s("C", C.LANG, [ "c language", "c programming", "ansi c" ], { listTokens: [ "C" ], families: [ "c-family" ] }),
    s("C++", C.LANG, [ "c++", "cpp" ], { families: [ "c-family" ], docs: "https://www.learncpp.com/" }),
    s("C#", C.LANG, [ "c#", "csharp", "c sharp" ], { families: [ "dotnet" ], docs: "https://learn.microsoft.com/en-us/dotnet/csharp/" }),
    s("Go", C.LANG, [ "golang", "go language", "go lang" ], { listTokens: [ "Go" ], docs: "https://go.dev/learn/" }),
    s("Rust", C.LANG, [ "rust", "rustlang" ], { docs: "https://doc.rust-lang.org/book/" }),
    s("Kotlin", C.LANG, [ "kotlin" ], { families: [ "jvm-lang", "android" ], docs: "https://kotlinlang.org/docs/home.html" }),
    s("Swift", C.LANG, [ "swift", "swiftui" ], { families: [ "ios" ], docs: "https://docs.swift.org/swift-book/" }),
    s("PHP", C.LANG, [ "php" ], { docs: "https://www.php.net/manual/en/" }),
    s("Ruby", C.LANG, [ "ruby" ], { docs: "https://www.ruby-lang.org/en/documentation/" }),
    s("Scala", C.LANG, [ "scala" ], { families: [ "jvm-lang" ] }),
    s("R", C.LANG, [ "r programming", "r language", "rstudio" ], { listTokens: [ "R" ] }),
    s("Dart", C.LANG, [ "dart" ], { families: [ "flutter" ] }),
    s("SQL", C.LANG, [ "sql", "pl/sql", "t-sql", "structured query language" ], { docs: "https://www.w3schools.com/sql/" }),
    s("Bash", C.LANG, [ "bash", "shell scripting", "shell script", "unix shell" ]),
    s("MATLAB", C.LANG, [ "matlab" ]),

    // ── Frontend ─────────────────────────────────────────────────────────────
    s("HTML", C.FRONTEND, [ "html", "html5" ], { docs: "https://developer.mozilla.org/en-US/docs/Learn/HTML" }),
    s("CSS", C.FRONTEND, [ "css", "css3" ], { families: [ "styling" ], docs: "https://developer.mozilla.org/en-US/docs/Learn/CSS" }),
    s("Sass", C.FRONTEND, [ "sass", "scss" ], { families: [ "styling" ], docs: "https://sass-lang.com/guide/" }),
    s("Tailwind CSS", C.FRONTEND, [ "tailwind", "tailwindcss", "tailwind css" ], { families: [ "styling" ], docs: "https://tailwindcss.com/docs" }),
    s("Bootstrap", C.FRONTEND, [ "bootstrap" ], { families: [ "styling" ], docs: "https://getbootstrap.com/docs/" }),
    s("React", C.FRONTEND, [ "react", "react.js", "reactjs", "react js" ], { families: [ "frontend-framework", "react-eco" ], docs: "https://react.dev/learn" }),
    s("Next.js", C.FRONTEND, [ "next.js", "nextjs", "next js" ], { families: [ "react-eco" ], docs: "https://nextjs.org/learn" }),
    s("Angular", C.FRONTEND, [ "angular", "angularjs", "angular.js" ], { families: [ "frontend-framework" ], docs: "https://angular.dev/tutorials" }),
    s("Vue.js", C.FRONTEND, [ "vue", "vue.js", "vuejs", "nuxt", "nuxt.js" ], { families: [ "frontend-framework" ], docs: "https://vuejs.org/guide/introduction.html" }),
    s("Svelte", C.FRONTEND, [ "svelte", "sveltekit" ], { families: [ "frontend-framework" ] }),
    s("Redux", C.FRONTEND, [ "redux", "redux toolkit", "rtk" ], { families: [ "react-eco", "state-management" ], docs: "https://redux.js.org/tutorials/essentials/part-1-overview-concepts" }),
    s("jQuery", C.FRONTEND, [ "jquery" ]),
    s("Vite", C.FRONTEND, [ "vite" ], { families: [ "bundler" ] }),
    s("Webpack", C.FRONTEND, [ "webpack" ], { families: [ "bundler" ] }),
    s("Responsive Design", C.FRONTEND, [ "responsive design", "responsive web design", "mobile-first", "media queries" ]),
    s("Figma", C.FRONTEND, [ "figma" ], { families: [ "design-tool" ] }),

    // ── Backend frameworks ───────────────────────────────────────────────────
    s("Node.js", C.BACKEND, [ "node.js", "nodejs", "node js" ], { listTokens: [ "Node" ], families: [ "js-backend" ], docs: "https://nodejs.org/en/learn" }),
    s("Express.js", C.BACKEND, [ "express.js", "expressjs", "express js" ], { listTokens: [ "Express" ], families: [ "js-backend" ], docs: "https://expressjs.com/en/starter/installing.html" }),
    s("NestJS", C.BACKEND, [ "nestjs", "nest.js" ], { families: [ "js-backend" ] }),
    s("Django", C.BACKEND, [ "django", "django rest framework", "drf" ], { families: [ "python-web" ], docs: "https://docs.djangoproject.com/en/stable/intro/tutorial01/" }),
    s("Flask", C.BACKEND, [ "flask" ], { families: [ "python-web" ], docs: "https://flask.palletsprojects.com/" }),
    s("FastAPI", C.BACKEND, [ "fastapi", "fast api" ], { families: [ "python-web" ], docs: "https://fastapi.tiangolo.com/tutorial/" }),
    s("Spring Boot", C.BACKEND, [ "spring boot", "springboot", "spring framework", "spring mvc" ], { listTokens: [ "Spring" ], families: [ "java-web" ], docs: "https://spring.io/guides" }),
    s("Hibernate", C.BACKEND, [ "hibernate", "jpa" ], { families: [ "java-web" ] }),
    s("ASP.NET", C.BACKEND, [ "asp.net", "asp.net core", ".net core", ".net", "dotnet" ], { families: [ "dotnet" ], docs: "https://learn.microsoft.com/en-us/aspnet/core/" }),
    s("Laravel", C.BACKEND, [ "laravel" ]),
    s("Ruby on Rails", C.BACKEND, [ "ruby on rails", "rails" ]),
    s("REST API", C.BACKEND, [ "rest api", "rest apis", "restful", "restful api", "restful apis" ], { docs: "https://developer.mozilla.org/en-US/docs/Glossary/REST" }),
    s("GraphQL", C.BACKEND, [ "graphql", "apollo" ], { docs: "https://graphql.org/learn/" }),
    s("gRPC", C.BACKEND, [ "grpc" ]),
    s("WebSockets", C.BACKEND, [ "websocket", "websockets", "socket.io" ]),
    s("Microservices", C.BACKEND, [ "microservices", "microservice", "micro-services", "microservice architecture" ]),
    s("JWT Authentication", C.BACKEND, [ "jwt", "json web token", "json web tokens" ], { families: [ "auth" ] }),
    s("OAuth", C.BACKEND, [ "oauth", "oauth2", "oauth 2.0", "openid connect" ], { families: [ "auth" ] }),

    // ── Databases ────────────────────────────────────────────────────────────
    s("MySQL", C.DB, [ "mysql", "mariadb" ], { families: [ "relational-db" ], docs: "https://dev.mysql.com/doc/" }),
    s("PostgreSQL", C.DB, [ "postgresql", "postgres", "psql" ], { families: [ "relational-db" ], docs: "https://www.postgresql.org/docs/current/tutorial.html" }),
    s("SQL Server", C.DB, [ "sql server", "mssql", "ms sql" ], { families: [ "relational-db" ] }),
    s("Oracle Database", C.DB, [ "oracle database", "oracle db", "oracle sql" ], { listTokens: [ "Oracle" ], families: [ "relational-db" ] }),
    s("SQLite", C.DB, [ "sqlite" ], { families: [ "relational-db" ] }),
    s("MongoDB", C.DB, [ "mongodb", "mongo db", "mongo", "mongoose", "mongodb atlas" ], { families: [ "nosql-db" ], docs: "https://learn.mongodb.com/" }),
    s("Redis", C.DB, [ "redis" ], { families: [ "cache" ], docs: "https://redis.io/docs/latest/" }),
    s("Cassandra", C.DB, [ "cassandra" ], { families: [ "nosql-db" ] }),
    s("DynamoDB", C.DB, [ "dynamodb" ], { families: [ "nosql-db" ] }),
    s("Firebase", C.DB, [ "firebase", "firestore" ], { families: [ "nosql-db", "baas" ], docs: "https://firebase.google.com/docs" }),
    s("Elasticsearch", C.DB, [ "elasticsearch", "elastic search", "opensearch" ]),
    s("Database Design", C.DB, [ "database design", "data modeling", "data modelling", "normalization", "er diagram", "dbms" ]),

    // ── Cloud & DevOps ───────────────────────────────────────────────────────
    s("AWS", C.CLOUD, [ "aws", "amazon web services", "ec2", "s3", "aws lambda" ], { families: [ "cloud" ], docs: "https://aws.amazon.com/getting-started/" }),
    s("Microsoft Azure", C.CLOUD, [ "azure", "microsoft azure" ], { families: [ "cloud" ], docs: "https://learn.microsoft.com/en-us/training/azure/" }),
    s("Google Cloud", C.CLOUD, [ "gcp", "google cloud", "google cloud platform" ], { families: [ "cloud" ], docs: "https://cloud.google.com/docs/get-started" }),
    s("Docker", C.CLOUD, [ "docker", "dockerfile", "docker compose", "containerization" ], { families: [ "containers" ], docs: "https://docs.docker.com/get-started/" }),
    s("Kubernetes", C.CLOUD, [ "kubernetes", "k8s", "helm" ], { families: [ "containers" ], docs: "https://kubernetes.io/docs/tutorials/kubernetes-basics/" }),
    s("CI/CD", C.CLOUD, [ "ci/cd", "ci cd", "continuous integration", "continuous deployment", "continuous delivery" ], { families: [ "cicd" ] }),
    s("Jenkins", C.CLOUD, [ "jenkins" ], { families: [ "cicd" ] }),
    s("GitHub Actions", C.CLOUD, [ "github actions" ], { families: [ "cicd" ], docs: "https://docs.github.com/en/actions" }),
    s("Terraform", C.CLOUD, [ "terraform", "infrastructure as code", "iac" ], { docs: "https://developer.hashicorp.com/terraform/tutorials" }),
    s("Linux", C.CLOUD, [ "linux", "ubuntu", "unix" ], { docs: "https://linuxjourney.com/" }),
    s("Nginx", C.CLOUD, [ "nginx" ]),
    s("Vercel", C.CLOUD, [ "vercel", "netlify" ], { families: [ "hosting" ] }),

    // ── Data science & AI ────────────────────────────────────────────────────
    s("Machine Learning", C.DATA, [ "machine learning", "ml models", "supervised learning", "unsupervised learning" ], { families: [ "ml" ], docs: "https://developers.google.com/machine-learning/crash-course" }),
    s("Deep Learning", C.DATA, [ "deep learning", "neural networks", "neural network", "cnn", "rnn", "lstm" ], { families: [ "ml" ] }),
    s("Natural Language Processing", C.DATA, [ "natural language processing", "nlp", "text mining" ], { families: [ "ml" ] }),
    s("Computer Vision", C.DATA, [ "computer vision", "opencv", "image processing" ], { families: [ "ml" ] }),
    s("Generative AI", C.DATA, [ "generative ai", "genai", "gen ai", "llm", "llms", "large language models", "prompt engineering", "langchain", "rag" ], { families: [ "ml" ] }),
    s("TensorFlow", C.DATA, [ "tensorflow", "keras" ], { families: [ "ml-framework" ], docs: "https://www.tensorflow.org/tutorials" }),
    s("PyTorch", C.DATA, [ "pytorch", "torch" ], { families: [ "ml-framework" ], docs: "https://pytorch.org/tutorials/" }),
    s("Scikit-learn", C.DATA, [ "scikit-learn", "sklearn", "scikit learn" ], { families: [ "ml-framework" ], docs: "https://scikit-learn.org/stable/getting_started.html" }),
    s("Pandas", C.DATA, [ "pandas" ], { families: [ "py-data" ], docs: "https://pandas.pydata.org/docs/getting_started/" }),
    s("NumPy", C.DATA, [ "numpy" ], { families: [ "py-data" ], docs: "https://numpy.org/learn/" }),
    s("Data Visualization", C.DATA, [ "data visualization", "data visualisation", "matplotlib", "seaborn", "plotly" ], { families: [ "bi" ] }),
    s("Power BI", C.DATA, [ "power bi", "powerbi" ], { families: [ "bi" ] }),
    s("Tableau", C.DATA, [ "tableau" ], { families: [ "bi" ] }),
    s("Data Analysis", C.DATA, [ "data analysis", "data analytics", "exploratory data analysis", "eda" ], { families: [ "bi" ] }),
    s("Statistics", C.DATA, [ "statistics", "statistical analysis", "probability" ]),
    s("Apache Spark", C.DATA, [ "apache spark", "spark", "pyspark" ], { families: [ "big-data" ] }),
    s("Hadoop", C.DATA, [ "hadoop", "hdfs", "mapreduce" ], { families: [ "big-data" ] }),
    s("Excel", C.DATA, [ "ms excel", "microsoft excel", "advanced excel", "spreadsheets" ], { listTokens: [ "Excel" ] }),
    s("Jupyter", C.DATA, [ "jupyter", "jupyter notebook", "google colab" ]),

    // ── Mobile ───────────────────────────────────────────────────────────────
    s("Android Development", C.MOBILE, [ "android", "android studio", "android development" ], { families: [ "android", "mobile" ], docs: "https://developer.android.com/courses" }),
    s("iOS Development", C.MOBILE, [ "ios", "ios development", "xcode" ], { families: [ "ios", "mobile" ] }),
    s("React Native", C.MOBILE, [ "react native", "react-native" ], { families: [ "mobile", "react-eco" ], docs: "https://reactnative.dev/docs/getting-started" }),
    s("Flutter", C.MOBILE, [ "flutter" ], { families: [ "mobile", "flutter" ], docs: "https://docs.flutter.dev/get-started" }),

    // ── Testing ──────────────────────────────────────────────────────────────
    s("Unit Testing", C.TESTING, [ "unit testing", "unit tests", "test driven development", "tdd" ], { families: [ "testing" ] }),
    s("Jest", C.TESTING, [ "jest", "react testing library" ], { families: [ "testing", "js-testing" ], docs: "https://jestjs.io/docs/getting-started" }),
    s("Mocha", C.TESTING, [ "mocha", "chai" ], { families: [ "js-testing" ] }),
    s("Cypress", C.TESTING, [ "cypress" ], { families: [ "e2e-testing" ] }),
    s("Selenium", C.TESTING, [ "selenium", "webdriver" ], { families: [ "e2e-testing" ] }),
    s("Playwright", C.TESTING, [ "playwright" ], { families: [ "e2e-testing" ] }),
    s("JUnit", C.TESTING, [ "junit", "mockito" ], { families: [ "testing" ] }),
    s("PyTest", C.TESTING, [ "pytest", "unittest" ], { families: [ "testing" ] }),
    s("Postman", C.TESTING, [ "postman", "api testing" ], { docs: "https://learning.postman.com/docs/introduction/overview/" }),

    // ── Tools & platforms ────────────────────────────────────────────────────
    s("Git", C.TOOLS, [ "git", "version control" ], { families: [ "vcs" ], docs: "https://git-scm.com/book/en/v2" }),
    s("GitHub", C.TOOLS, [ "github", "gitlab", "bitbucket" ], { families: [ "vcs" ] }),
    s("Jira", C.TOOLS, [ "jira", "confluence" ]),
    s("VS Code", C.TOOLS, [ "vs code", "vscode", "visual studio code" ]),
    s("Kafka", C.TOOLS, [ "kafka", "apache kafka" ], { families: [ "messaging" ] }),
    s("RabbitMQ", C.TOOLS, [ "rabbitmq" ], { families: [ "messaging" ] }),
    s("Blockchain", C.TOOLS, [ "blockchain", "solidity", "web3", "ethereum", "smart contracts" ]),

    // ── Core concepts & practices ────────────────────────────────────────────
    s("Data Structures & Algorithms", C.CONCEPTS, [ "data structures", "algorithms", "dsa", "data structures and algorithms", "competitive programming", "leetcode" ], { docs: "https://www.geeksforgeeks.org/learn-data-structures-and-algorithms-dsa-tutorial/" }),
    s("Object-Oriented Programming", C.CONCEPTS, [ "object oriented programming", "object-oriented programming", "oop", "oops", "object oriented design" ]),
    s("System Design", C.CONCEPTS, [ "system design", "distributed systems", "scalable systems", "high level design", "low level design" ], { docs: "https://github.com/donnemartin/system-design-primer" }),
    s("Design Patterns", C.CONCEPTS, [ "design patterns", "solid principles", "mvc" ]),
    s("Operating Systems", C.CONCEPTS, [ "operating systems", "operating system" ]),
    s("Computer Networks", C.CONCEPTS, [ "computer networks", "computer networking", "tcp/ip", "http/https" ]),
    s("Agile", C.CONCEPTS, [ "agile", "scrum", "kanban", "sprint planning" ]),
    s("Cybersecurity", C.CONCEPTS, [ "cybersecurity", "cyber security", "information security", "owasp", "penetration testing" ]),
    s("Web Accessibility", C.CONCEPTS, [ "accessibility", "wcag", "a11y" ]),
    s("SEO", C.CONCEPTS, [ "seo", "search engine optimization" ]),
]

// Quick lookup: canonical name -> skill definition
const SKILL_BY_NAME = new Map(SKILLS.map(skill => [ skill.name, skill ]))

module.exports = { SKILLS, SKILL_BY_NAME, CATEGORIES: C }
