/**
 * Mulwa Brews — Bar Tab & Checkout Page
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useState } from 'react';
import { Banknote, Check, CreditCard, Minus, Plus, Smartphone, Trash2 } from 'lucide-react';
import {
  createOrderRecord,
  getCartCount,
  getCartSubtotalCents,
  loadOrdersFromStorage,
  saveOrderToStorage,
  type CartItem,
  type OrderRecord,
  type PaymentMethod,
} from '../lib/cart';
import { getDrinkVisualTheme } from '../lib/drinkPhotos';
import { formatPrice } from '../lib/math';
import { getCocktailPath } from '../lib/routes';
import { ALL_DRINKS, type DrinkId } from '../lib/teas';
import { MastercardBadge, MpesaBadge, VisaBadge } from '../components/BrandIcons';
import { Footer, type PageRoute } from '../components/Footer';

interface TabPageProps {
  items: readonly CartItem[];
  onUpdateQty: (drinkId: DrinkId, delta: number) => void;
  onRemove: (drinkId: DrinkId) => void;
  onClearCart: () => void;
  onSelectDrink: (slug: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const TabPage: React.FC<TabPageProps> = ({
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
  onSelectDrink,
  onNavigate,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [tableOrPhone, setTableOrPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<OrderRecord | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrdersFromStorage());

  const subtotal = getCartSubtotalCents(items);
  const count = getCartCount(items);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim()) {
      setError('Please enter your name for the bar tab.');
      return;
    }
    if (!tableOrPhone.trim()) {
      setError(
        paymentMethod === 'mpesa'
          ? 'Please enter your M-Pesa phone number.'
          : 'Please enter your table number or phone.'
      );
      return;
    }
    setError(null);
    const order = createOrderRecord(items, customerName, tableOrPhone, paymentMethod);
    const nextOrders = saveOrderToStorage(order);
    setOrders(nextOrders);
    setConfirmed(order);
    onClearCart();
    setCustomerName('');
    setTableOrPhone('');
  };

  return (
    <main
      className="min-h-[100dvh] w-full flex flex-col"
      style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
    >
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-10 pt-24 sm:pt-28 pb-6">
        <h1 className="sr-only">My tab</h1>

        {confirmed ? (
          <section className="py-12 px-8 bg-[#f7d55a] border-y border-[#2b0d07]/25 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-sm font-semibold mb-2">
              <Check className="w-4 h-4" />
              <span>Order received</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl m-0">
              {confirmed.id} · Shaking now
            </h2>
            <p className="text-sm sm:text-base opacity-85 mt-3 mb-7">
              Thank you, {confirmed.customerName}. {confirmed.itemCount}{' '}
              {confirmed.itemCount === 1 ? 'pour' : 'pours'} ({formatPrice(confirmed.totalCents)} via{' '}
              {confirmed.paymentMethod === 'mpesa'
                ? 'M-Pesa'
                : confirmed.paymentMethod === 'card'
                  ? 'Card'
                  : 'Cash at bar'}
              ).
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  onNavigate('cocktails');
                }}
                className="bb-btn-sharp px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
              >
                Add more cocktails
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  onNavigate('home');
                }}
                className="bb-btn-outline px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
              >
                Back to bar
              </button>
            </div>
          </section>
        ) : items.length === 0 ? (
          <section className="py-12 sm:py-16 max-w-xl">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight m-0">
              Your tab is empty
            </h2>
            <p className="text-sm sm:text-base opacity-75 mt-3 mb-8 leading-relaxed">
              Choose from our craft cocktails and zero-proof coolers, or explore the bar.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('cocktails')}
                className="bb-btn-coral px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
              >
                Browse cocktails
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="bb-btn-outline px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
              >
                Bar
              </button>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col">
              {items.map((item) => {
                const drink = ALL_DRINKS.find((d) => d.id === item.teaId);
                if (!drink) return null;
                const theme = getDrinkVisualTheme(drink);
                const href = getCocktailPath(drink.slug);
                return (
                  <article
                    key={item.teaId}
                    className="py-5 border-b border-[#2b0d07]/12 first:pt-0 flex items-center gap-5"
                  >
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDrink(drink.slug);
                      }}
                      className="w-20 h-24 overflow-hidden p-0 shrink-0 no-underline block"
                      style={{ backgroundColor: theme.baseHex }}
                    >
                      <img
                        src={theme.photoSrc}
                        alt={theme.alt}
                        className="w-full h-full object-cover block"
                        style={{ objectPosition: theme.imgPosition }}
                      />
                    </a>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <a
                            href={href}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectDrink(drink.slug);
                            }}
                            className="font-display font-bold text-lg sm:text-xl leading-tight no-underline hover:text-[#e04d1f] transition-colors"
                            style={{ color: '#2b0d07' }}
                          >
                            {drink.name}
                          </a>
                          <div className="text-xs opacity-60 mt-0.5">
                            {drink.glassType} · {drink.strength}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.teaId)}
                          aria-label={`Remove ${drink.name}`}
                          className="p-2 cursor-pointer bg-transparent border-0 opacity-50 hover:opacity-100 hover:text-[#e04d1f]"
                          style={{ color: '#2b0d07' }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="inline-flex items-center border border-[#2b0d07]/25">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.teaId, -1)}
                            aria-label={`Decrease quantity of ${drink.name}`}
                            className="w-8 h-8 flex items-center justify-center cursor-pointer bg-transparent border-0 hover:bg-[#2b0d07] hover:text-[#fff6ea]"
                            style={{ color: '#2b0d07' }}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-9 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.teaId, 1)}
                            aria-label={`Increase quantity of ${drink.name}`}
                            className="w-8 h-8 flex items-center justify-center cursor-pointer bg-transparent border-0 hover:bg-[#2b0d07] hover:text-[#fff6ea]"
                            style={{ color: '#2b0d07' }}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-display font-bold text-base sm:text-lg tabular-nums">
                          {formatPrice(drink.priceCents * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <form
              onSubmit={handleCheckout}
              noValidate
              className="lg:col-span-5 flex flex-col gap-6 pt-6 lg:pt-0 lg:pl-8 lg:border-l border-[#2b0d07]/15 lg:sticky lg:top-24"
            >
              <div>
                <h2 className="font-display font-extrabold text-2xl m-0">Order summary</h2>
                <p className="text-sm opacity-60 mt-1 mb-0">
                  {count} {count === 1 ? 'pour' : 'pours'} ready to shake at the bar
                </p>
              </div>

              <div className="flex flex-col gap-2 text-sm border-y border-[#2b0d07]/15 py-4">
                <div className="flex items-center justify-between">
                  <span className="opacity-70">Subtotal</span>
                  <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-xs opacity-60">
                  <span>Taxes &amp; service</span>
                  <span>Included</span>
                </div>
                <div className="flex items-center justify-between pt-2 font-display font-extrabold text-xl">
                  <span>Total</span>
                  <span className="tabular-nums text-[#e04d1f]">{formatPrice(subtotal)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="text-xs font-medium opacity-70">Payment method</span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'mpesa', label: 'M-Pesa', icon: Smartphone },
                      { id: 'card', label: 'Card', icon: CreditCard },
                      { id: 'cash', label: 'Cash', icon: Banknote },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className="flex flex-col items-center gap-1 py-2.5 px-2 text-xs font-semibold cursor-pointer transition-colors"
                        style={{
                          backgroundColor: active ? '#2b0d07' : 'transparent',
                          color: active ? '#fff6ea' : '#2b0d07',
                          border: active ? '1.5px solid #2b0d07' : '1.5px solid rgba(43,13,7,0.22)',
                        }}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <MpesaBadge className="h-5 w-auto" />
                  <VisaBadge className="h-5 w-auto" />
                  <MastercardBadge className="h-5 w-auto" />
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium opacity-70">Your name</span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Wanjiku Mwangi"
                  className="bb-input-line text-base"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium opacity-70">
                  {paymentMethod === 'mpesa' ? 'M-Pesa phone number' : 'Table number or phone'}
                </span>
                <input
                  type="text"
                  value={tableOrPhone}
                  onChange={(e) => setTableOrPhone(e.target.value)}
                  placeholder={paymentMethod === 'mpesa' ? '+254 7XX XXX XXX' : 'Patio table 4'}
                  className="bb-input-line text-base"
                />
              </label>

              {error && (
                <div className="text-xs font-semibold text-[#c1271b]" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="bb-btn-coral w-full py-4 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
              >
                Place order · {formatPrice(subtotal)}
              </button>
            </form>
          </div>
        )}

        {orders.length > 0 && (
          <section className="mt-14 pt-6 border-t border-[#2b0d07]/15">
            <h3 className="font-display font-bold text-sm m-0 mb-3">Recent bar orders</h3>
            <div className="flex flex-col text-sm">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-2.5 border-b border-[#2b0d07]/10"
                >
                  <span className="font-medium">
                    {order.id} · {order.customerName} ({order.itemCount}{' '}
                    {order.itemCount === 1 ? 'pour' : 'pours'})
                  </span>
                  <span className="tabular-nums opacity-75 text-xs">
                    {formatPrice(order.totalCents)} · {order.paymentMethod.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      <Footer onNavigate={onNavigate} />
    </main>
  );
};
