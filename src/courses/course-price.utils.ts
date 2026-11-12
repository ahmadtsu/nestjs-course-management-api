import { enDiscountType } from './entities/course.entity.js'

export function calculateFinalPrice(price: number, discountType: enDiscountType, discountValue: number)
  {
    let result = price;

    switch(discountType) {
      case enDiscountType.PERCENTAGE:
        result = price - (price * (discountValue / 100 ));
        break;
      case enDiscountType.FIXED:
        result = price - discountValue;
        break;
    }

    return Math.round(result * 100) /100;
  } 