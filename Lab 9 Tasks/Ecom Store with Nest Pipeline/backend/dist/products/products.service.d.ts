import { Product } from './product.model';
export declare class ProductsService {
    private readonly products;
    findAll(category?: string, search?: string): Product[];
    findOne(id: number): Product;
}
