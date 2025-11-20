import fs from "fs/promises";
import path from "path";
import { logger } from "@appneural/cli-shared";
import { FileError } from "@appneural/cli-shared";

interface CreateMicroserviceOptions {
  name: string;
  db: string;
  events: boolean;
  docker: boolean;
}

const SERVICES_DIR = path.join(process.cwd(), "services");

async function writeFile(target: string, content: string): Promise<void> {
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, `${content}\n`, "utf-8");
}

function createMainFile(serviceName: string): string {
  return `import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
  console.log("APPNEURAL microservice '${serviceName}' running");
}

bootstrap();
`;
}

function createModuleFile(): string {
  return `import { Module } from "@nestjs/common";

@Module({
  imports: [],
  controllers: [],
  providers: []
})
export class AppModule {}
`;
}

function createPackageJson(name: string, db: string): string {
  const dependencies: Record<string, string> = {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "reflect-metadata": "^0.2.0",
    rxjs: "^7.8.0"
  };

  if (db && db !== "none") {
    dependencies[db] = "^0.0.0";
  }

  return JSON.stringify(
    {
      name: `@appneural/${name}`,
      version: "0.0.1",
      private: true,
      scripts: {
        start: "node dist/main.js",
        dev: "ts-node src/main.ts"
      },
      dependencies
    },
    null,
    2
  );
}

function dockerfileTemplate(name: string): string {
  return `FROM node:20-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN npm run build
CMD ["node", "dist/main.js"]
# APPNEURAL Dockerfile for ${name}
`;
}

export async function createMicroservice(options: CreateMicroserviceOptions): Promise<void> {
  if (!options.name) {
    throw new FileError("APPNEURAL microservice name missing");
  }

  const serviceDir = path.join(SERVICES_DIR, options.name);
  await fs.mkdir(serviceDir, { recursive: true });
  await writeFile(path.join(serviceDir, "src", "main.ts"), createMainFile(options.name));
  await writeFile(path.join(serviceDir, "src", "app.module.ts"), createModuleFile());
  await writeFile(path.join(serviceDir, "package.json"), createPackageJson(options.name, options.db));
  await writeFile(
    path.join(serviceDir, "appneural.service.json"),
    JSON.stringify(
      {
        name: options.name,
        database: options.db,
        events: options.events,
        docker: options.docker
      },
      null,
      2
    )
  );

  if (options.docker) {
    await writeFile(path.join(serviceDir, "Dockerfile"), dockerfileTemplate(options.name));
  }

  logger.success(`APPNEURAL microservice '${options.name}' scaffolded`);
}

export async function listMicroservices(): Promise<string[]> {
  try {
    const entries = await fs.readdir(SERVICES_DIR, { withFileTypes: true });
    return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  } catch (_error) {
    throw new FileError("APPNEURAL services directory missing");
  }
}
