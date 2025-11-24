export interface User {
    id?: string;
    name?: string;
    phone?: number;
    roles?: ['admin', 'customer'];
    defaultAddress?: string;
    addresses?: any;
    skipSync?: boolean;
    updatedAt?: Date | null;
    createdAt?: Date | null;
    email?: string;
    cart?: {
      items?: Array<any>;
    };
    subscription?: {
      amount?: number;
      expiredAt?: string;
      id?: string;
      plan?: {
        name?: string;
        status?: boolean;
      };
      status?: string;
    };
  }
  