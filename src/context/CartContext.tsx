
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import cartService, {
    type CartData,
} from '../services/cartService';

interface CartContextType {
    cart: CartData | null;
    loading: boolean;
    refreshCart: () => Promise<void>;
    addToCart: (
        variantId: number,
        quantity?: number
    ) => Promise<void>;
    updateQuantity: (
        itemId: number,
        quantity: number
    ) => Promise<void>;
    removeItem: (itemId: number) => Promise<void>;
    clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(
    undefined
);

export function CartProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [cart, setCart] = useState<CartData | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshCart = useCallback(async () => {
        try {
            const data = await cartService.getCart();
            setCart(data);
        } catch (error: any) {
            // Guests should not be forced to log in just to browse.
            if (error.response?.status === 401) {
                setCart(null);
                return;
            }

            throw error;
        }
    }, []);

    useEffect(() => {
        let mounted = true;

        cartService.getCart()
            .then((data) => {
                if (mounted) setCart(data);
            })
            .catch((error: any) => {
                if (
                    mounted &&
                    error.response?.status === 401
                ) {
                    setCart(null);
                }
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    const addToCart = async (
        variantId: number,
        quantity = 1
    ) => {
        await cartService.addToCart(variantId, quantity);
        await refreshCart();
    };

    const updateQuantity = async (
        itemId: number,
        quantity: number
    ) => {
        await cartService.updateQuantity(itemId, quantity);
        await refreshCart();
    };

    const removeItem = async (itemId: number) => {
        await cartService.removeItem(itemId);
        await refreshCart();
    };

    const clearCart = async () => {
        await cartService.clearCart();
        await refreshCart();
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                refreshCart,
                addToCart,
                updateQuantity,
                removeItem,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            'useCart must be used inside CartProvider'
        );
    }

    return context;
}
