import { PipeTransform } from '@nestjs/common';
export declare class TrimStringPipe implements PipeTransform<unknown, string | undefined> {
    transform(value: unknown): string | undefined;
}
