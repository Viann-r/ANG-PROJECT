import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ProductCard } from '../product-card/product-card';

interface ProductCategory {
  id: string;
  name: string;
  image: string;
}

@Component({
  selector: 'app-products',
  imports: [ FormsModule, ProductCard ],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  productsList = signal<any>(null);
  categories = signal<ProductCategory[]>([]);
  brands = signal<string[]>([]);
  isFilterOpen = signal(false);
  pageSize = signal(10);
  pageIndex = signal(1);
  filters = {
    keywords: '',
    category_id: '',
    brand: '',
    rating: '',
    price_min: '',
    price_max: '',
    sort_by: 'price',
    sort_direction: 'asc',
  };

  private http = inject(HttpClient);

  ngOnInit() { 
    this.getProducts();
    this.getCategories();
    this.getBrands();
   }

   getProducts() {
    const params: Record<string, string | number> = {
      page_size: this.pageSize(),
      page_index: this.pageIndex(),
    };

    for (const [key, value] of Object.entries(this.filters)) {
      if (value !== '') {
        params[key] = value;
      }
    }

    this.http
    .get<any>('https://api.everrest.educata.dev/shop/products/search', {
      params,
    })
    .subscribe({
      next: (data) => {
        this.productsList.set(data);
      },
    })
    }

    getCategories() {
      this.http
        .get<ProductCategory[]>('https://api.everrest.educata.dev/shop/products/categories')
        .subscribe({
          next: (data) => this.categories.set(data),
        });
    }

    getBrands() {
      this.http
        .get<string[]>('https://api.everrest.educata.dev/shop/products/brands')
        .subscribe({
          next: (data) => this.brands.set(data),
        });
    }

    applyFilters() {
      this.pageIndex.set(1);
      this.getProducts();
      this.isFilterOpen.set(false);
    }

    resetFilters() {
      this.filters = {
        keywords: '',
        category_id: '',
        brand: '',
        rating: '',
        price_min: '',
        price_max: '',
        sort_by: 'price',
        sort_direction: 'asc',
      };
      this.applyFilters();
    }

    toggleFilters() {
      this.isFilterOpen.update((value) => !value);
    }

    nextPage() {
      if (this.productsList() && this.pageIndex() * this.pageSize() < this.productsList().total) {
        this.pageIndex.update((page) => page + 1);
        this.getProducts();
      }
    }
    prevPage() {
      if (this.pageIndex() > 1) {
        this.pageIndex.update((page) => page - 1)
        this.getProducts();
      }
    }
}
