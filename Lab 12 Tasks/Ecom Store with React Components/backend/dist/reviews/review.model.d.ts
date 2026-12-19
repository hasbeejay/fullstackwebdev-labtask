export interface Review {
    id: number;
    productId: number;
    productName: string;
    author: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: string;
}
