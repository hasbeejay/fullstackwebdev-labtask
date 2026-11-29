import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from './product.model';

@Injectable()
export class ProductsService {
  private readonly products: Product[] = [
    { id: 1, name: 'Aurora Wireless Headphones', category: 'Audio', price: 129, rating: 4.9, reviewsCount: 312, emoji: '🎧', badge: 'Bestseller', description: 'Active noise-cancelling over-ear headphones with 40-hour battery life.', stock: 24 },
    { id: 2, name: 'Linen Lounge Chair', category: 'Home', price: 249, rating: 4.8, reviewsCount: 148, emoji: '🪑', badge: 'Top Rated', description: 'Ergonomic lounge chair upholstered in breathable Belgian linen.', stock: 8 },
    { id: 3, name: 'Trailblazer Backpack', category: 'Outdoor', price: 89, rating: 4.9, reviewsCount: 274, emoji: '🎒', badge: 'Bestseller', description: 'Weather-resistant 28L pack with padded laptop sleeve and YKK zips.', stock: 31 },
    { id: 4, name: 'Ceramic Pour-Over Set', category: 'Kitchen', price: 54, rating: 4.7, reviewsCount: 195, emoji: '☕', description: 'Hand-glazed stoneware coffee dripper paired with a thermal mug.', stock: 16 },
    { id: 5, name: 'Chrono Smartwatch', category: 'Tech', price: 199, rating: 4.8, reviewsCount: 221, emoji: '⌚', badge: 'New', description: 'AMOLED fitness & notification watch with 10-day battery and GPS.', stock: 12 },
    { id: 6, name: 'Sunset Sneakers', category: 'Fashion', price: 119, rating: 4.7, reviewsCount: 164, emoji: '👟', description: 'Featherweight breathable knit sneakers for daily city miles.', stock: 19 },
    { id: 7, name: 'Botanica Plant Trio', category: 'Home', price: 39, rating: 4.9, reviewsCount: 289, emoji: '🪴', description: 'Three low-maintenance air-purifying desk plants in matte pots.', stock: 40 },
    { id: 8, name: 'Lumen Desk Lamp', category: 'Home', price: 45, rating: 4.8, reviewsCount: 207, emoji: '💡', badge: 'Popular', description: 'Stepless warm-to-cool LED task lamp with USB-C charging port.', stock: 27 },
    { id: 9, name: 'Keystone Mechanical Keyboard', category: 'Tech', price: 149, rating: 4.9, reviewsCount: 183, emoji: '⌨️', badge: 'New', description: 'Hot-swappable 75% wireless mechanical keyboard with tactile switches.', stock: 14 },
    { id: 10, name: 'Nomad Insulated Tumbler', category: 'Kitchen', price: 32, rating: 4.8, reviewsCount: 142, emoji: '🥤', description: 'Double-wall vacuum stainless tumbler that keeps drinks cold for 24h.', stock: 52 },
    { id: 11, name: 'Timber Monitor Stand', category: 'Tech', price: 78, rating: 4.7, reviewsCount: 96, emoji: '🖥️', description: 'Solid walnut desk shelf with hidden cable channel and pen tray.', stock: 11 },
    { id: 12, name: 'Alpine Merino Beanie', category: 'Fashion', price: 34, rating: 4.8, reviewsCount: 118, emoji: '🧶', badge: 'Limited', description: 'Ultra-soft 100% merino wool knit beanie for crisp mornings.', stock: 22 },
  ];

  findAll(category?: string, search?: string): Product[] {
    return this.products.filter((product) =>
      (!category || category.toLowerCase() === 'all' || product.category.toLowerCase() === category.toLowerCase()) &&
      (!search ||
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase())),
    );
  }

  findOne(id: number): Product {
    const product = this.products.find((item) => item.id === id);
    if (!product) throw new NotFoundException(`Product #${id} not found`);
    return product;
  }
}
