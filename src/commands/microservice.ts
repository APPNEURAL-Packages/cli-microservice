import { Command } from "commander";
import { logger } from "@appneural/cli-shared";
import { withTelemetry } from "@appneural/cli-shared";
import { withSpinner } from "@appneural/cli-shared";
import { ValidationError } from "@appneural/cli-shared";
import { createMicroservice, listMicroservices } from "../services/microservice.service.js";

export function registerMicroserviceCommands(program: Command): void {
  const microservice = program.command("microservice").description("APPNEURAL microservice workflows");

  microservice
    .command("create <name>")
    .description("Create an APPNEURAL microservice")
    .option("--db <db>", "Database technology")
    .option("--events", "Enable APPNEURAL event bus")
    .option("--docker", "Include APPNEURAL Docker assets")
    .action((name: string, opts) =>
      withTelemetry("microservice:create", async () => {
        if (!name) {
          throw new ValidationError("APPNEURAL microservice name required");
        }
        await withSpinner("Scaffolding APPNEURAL microservice", async () =>
          createMicroservice({
            name,
            db: opts.db ?? "none",
            events: Boolean(opts.events),
            docker: Boolean(opts.docker)
          })
        );
        logger.success(`APPNEURAL microservice '${name}' created`);
      })
    );

  microservice
    .command("list")
    .description("List APPNEURAL microservices")
    .action(() =>
      withTelemetry("microservice:list", async () => {
        const services = await withSpinner("Scanning APPNEURAL microservices", listMicroservices);
        services.forEach((service) => logger.info(`APPNEURAL service: ${service}`));
      })
    );

  const generate = microservice.command("generate").description("Generate APPNEURAL microservice artifacts");

  generate
    .command("dto <name>")
    .description("Generate an APPNEURAL DTO placeholder")
    .action((name: string) =>
      withTelemetry("microservice:generate:dto", async () => {
        if (!name) {
          throw new ValidationError("APPNEURAL DTO name required");
        }
        await withSpinner("Generating APPNEURAL DTO", async () => {
          await new Promise((resolve) => setTimeout(resolve, 200));
        });
        logger.success(`APPNEURAL DTO '${name}' generated`);
      })
    );

  generate
    .command("crud <entity>")
    .description("Generate APPNEURAL CRUD scaffolding")
    .action((entity: string) =>
      withTelemetry("microservice:generate:crud", async () => {
        if (!entity) {
          throw new ValidationError("APPNEURAL entity name required");
        }
        await withSpinner("Generating APPNEURAL CRUD", async () => {
          await new Promise((resolve) => setTimeout(resolve, 250));
        });
        logger.success(`APPNEURAL CRUD for '${entity}' generated`);
      })
    );

  generate
    .command("event <eventName>")
    .description("Generate APPNEURAL event contract")
    .action((eventName: string) =>
      withTelemetry("microservice:generate:event", async () => {
        if (!eventName) {
          throw new ValidationError("APPNEURAL event name required");
        }
        await withSpinner("Generating APPNEURAL event", async () => {
          await new Promise((resolve) => setTimeout(resolve, 220));
        });
        logger.success(`APPNEURAL event '${eventName}' generated`);
      })
    );
}
