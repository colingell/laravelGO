export type User = { id: number; name: string; email: string; is_admin: boolean };
export type Product = {
    id: number;
    name: string;
    description: string;
    price_cents: number;
    color: string;
    background: string;
    design: string;
    label: string;
};
export type OrderItem = { id: number; name: string; size: string; quantity: number; price_cents: number };
export type Order = {
    id: number;
    status: string;
    total_cents: number;
    created_at: string;
    items: OrderItem[];
    user?: User;
};
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
