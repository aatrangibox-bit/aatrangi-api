import { Module } from "@nestjs/common";
import { CategoriesModule } from "./categories/categories.module";
import { ProductsModule } from "./products/products.module";
import { GiftPersonsModule } from "./gift-persons/gift-persons.module";
import { OccasionsModule } from "./occasions/occasions.module";
import { PriceBandsModule } from "./price-bands/price-bands.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { MetaModule } from "./meta/meta.module";
import { VendorsModule } from "./vendors/vendors.module";

@Module({
  imports: [
    CategoriesModule,
    ProductsModule,
    GiftPersonsModule,
    OccasionsModule,
    PriceBandsModule,
    ReviewsModule,
    MetaModule,
    VendorsModule
  ],
  exports: [CategoriesModule, ProductsModule, GiftPersonsModule, OccasionsModule, PriceBandsModule, ReviewsModule, MetaModule, VendorsModule]
})
export class CatalogModule {}
