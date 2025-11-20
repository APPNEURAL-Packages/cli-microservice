interface CreateMicroserviceOptions {
    name: string;
    db: string;
    events: boolean;
    docker: boolean;
}
export declare function createMicroservice(options: CreateMicroserviceOptions): Promise<void>;
export declare function listMicroservices(): Promise<string[]>;
export {};
//# sourceMappingURL=microservice.service.d.ts.map