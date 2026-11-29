import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly products;
    constructor(products: ProductsService);
    findAll(category?: string, search?: string): import("./product.model").Product[];
    findOne(id: number): import("./product.model").Product;
}
