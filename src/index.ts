import { Command } from "commander";
import { registerMicroserviceCommands } from "./commands/microservice.js";

export default function register(program: Command): void {
  registerMicroserviceCommands(program);
}
