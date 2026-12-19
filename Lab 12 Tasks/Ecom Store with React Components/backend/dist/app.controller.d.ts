export declare class AppController {
    getPipelineInfo(): {
        name: string;
        stages: {
            order: number;
            type: string;
            name: string;
            scope: string;
        }[];
    };
}
