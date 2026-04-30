import { BaseEntity } from 'typeorm';
export declare abstract class BaseEntityClass extends BaseEntity {
    id: string;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date;
    constructor();
}
