import {
  LayoutDashboard,
  FolderTree,
  Truck,
  Package,
  ShoppingCart,
  Receipt,
  Boxes,
  BarChart3,
  Users,
  ScrollText,
} from 'lucide-react';
import { ROLES } from './constants';

const ALL_ROLES = [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF];

export const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: ALL_ROLES },
  { label: 'Categories', to: '/categories', icon: FolderTree, roles: ALL_ROLES },
  { label: 'Suppliers', to: '/suppliers', icon: Truck, roles: ALL_ROLES },
  { label: 'Products', to: '/products', icon: Package, roles: ALL_ROLES },
  { label: 'Purchases', to: '/purchases', icon: ShoppingCart, roles: ALL_ROLES },
  { label: 'Sales', to: '/sales', icon: Receipt, roles: ALL_ROLES },
  { label: 'Inventory', to: '/inventory', icon: Boxes, roles: ALL_ROLES },
  { label: 'Reports', to: '/reports', icon: BarChart3, roles: [ROLES.ADMIN, ROLES.MANAGER] },
  { label: 'Users', to: '/users', icon: Users, roles: [ROLES.ADMIN] },
  { label: 'Audit Logs', to: '/audit-logs', icon: ScrollText, roles: [ROLES.ADMIN] },
];
