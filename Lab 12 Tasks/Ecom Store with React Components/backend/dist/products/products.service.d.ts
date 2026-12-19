import { Repository } from 'typeorm';
import { Product } from './product.entity';
export declare class ProductsService {
    private readonly products;
    constructor(products: Repository<Product>);
    findAll(category?: string, search?: string): Promise<Product[]>;
    findOne(id: number): Promise<Product>;
}
