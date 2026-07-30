export const API_BASE_URL = 'http://localhost:8080/api/v1';
export const UPLOADS_BASE_URL = 'http://localhost:8080/uploads/products';

export const ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  STAFF: 'STAFF',
};

// The backend spec doesn't document how role IDs map to role names.
// Assumed 1/2/3 in this order — verify against the actual `roles` table
// and adjust if your seed data differs.
export const ROLE_ID_MAP = {
  [ROLES.ADMIN]: 1,
  [ROLES.MANAGER]: 2,
  [ROLES.STAFF]: 3,
};

export const PURCHASE_STATUS = {
  PENDING: 'PENDING',
  RECEIVED: 'RECEIVED',
  CANCELLED: 'CANCELLED',
};

export const SALE_STATUS = {
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const PAYMENT_METHODS = {
  CASH: 'CASH',
  CARD: 'CARD',
  BANK_TRANSFER: 'BANK_TRANSFER',
};

export const ADJUSTMENT_TYPES = {
  ADJUSTMENT: 'ADJUSTMENT',
  DAMAGED: 'DAMAGED',
};
