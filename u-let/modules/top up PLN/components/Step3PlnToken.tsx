"use client";

import React from "react";
import { Check, Zap } from "lucide-react";
import { PlnCustomerInfo, PlnTokenProductItem } from "../types";
import {
  calculateEstimatedKwh,
  formatKwh,
  formatPlnRupiah,
} from "../utils/pln-helpers";
import { PlnCustomerPreview } from "./PlnCustomerPreview";

interface Step3PlnTokenProps {
  customer: PlnCustomerInfo;
  products: PlnTokenProductItem[];
  selectedProductId: string;
  onSelectProduct: (productId: string) => void;
}

export const Step3PlnToken: React.FC<Step3PlnTokenProps> = ({
  customer,
  products,
  selectedProductId,
  onSelectProduct,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-[#022f3a]">
        Pilih Nominal Token
      </h2>

      {/* Komponen Bersama: Preview Data Pelanggan */}
      <PlnCustomerPreview customer={customer} />

      {/* Grid Nominal Token: 3 kolom desktop, 2 kolom tablet & mobile (WF 18 Step 3A) */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {products.map((product) => {
          const active = selectedProductId === product.id;
          const kwh = calculateEstimatedKwh(
            product.nominal,
            customer.ratePerKwh,
            customer.ppjRate,
            customer.ppnRate
          );

          return (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product.id)}
              aria-pressed={active}
              className={`relative min-h-[113px] p-4 rounded-2xl border text-left flex flex-col items-start justify-center gap-2 transition-all active:scale-[0.98] ${
                active
                  ? "border-[#79c866] bg-gradient-to-br from-[#f7fff4] to-[#eff9eb] ring-1 ring-[#7ed957]/55 shadow-[0_6px_16px_rgba(28,115,56,0.07)]"
                  : "border-[#e0eae3] bg-white shadow-[0_4px_12px_rgba(2,47,58,0.035)] hover:-translate-y-0.5 hover:border-[#add6a4] hover:shadow-[0_9px_18px_rgba(2,47,58,0.075)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full grid place-items-center bg-[#7ed957] text-[#194b2e] transition-all ${
                  active ? "opacity-100 scale-100" : "opacity-0 scale-75"
                }`}
              >
                <Check className="w-3 h-3" strokeWidth={2.8} />
              </span>

              <span className="w-7.5 h-7.5 rounded-lg bg-[#f0f8ec] text-[#29864a] grid place-items-center">
                <Zap className="w-4 h-4" strokeWidth={2} />
              </span>

              <b className="text-base font-heading font-extrabold text-[#022f3a] tracking-tight">
                {formatPlnRupiah(product.nominal)}
              </b>

              <small className="text-[11px] font-medium text-[#647b72]">
                ± {formatKwh(kwh)}
              </small>
            </button>
          );
        })}
      </div>
    </div>
  );
};
