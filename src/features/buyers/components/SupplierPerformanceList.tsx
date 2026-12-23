import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

/** One of the buyer's own orders, reduced to what this panel needs. */
export interface SupplierOrder {
  farm: string;
  crop: string;
  status: string;
}

interface SupplierMetric {
  name: string;
  crops: string[];
  deals: number;
  delivered: number;
}

/** Summarises the buyer's own orders by farm. Nothing here is sample data. */
export function SupplierPerformanceList({ orders }: { orders: SupplierOrder[] }) {
  const byFarm = new Map<string, SupplierMetric>();
  for (const o of orders) {
    const m = byFarm.get(o.farm) ?? { name: o.farm, crops: [], deals: 0, delivered: 0 };
    m.deals += 1;
    if (o.status === "DELIVERED" || o.status === "COMPLETED") m.delivered += 1;
    if (!m.crops.includes(o.crop)) m.crops.push(o.crop);
    byFarm.set(o.farm, m);
  }
  const suppliers = [...byFarm.values()].sort((a, b) => b.deals - a.deals).slice(0, 6);

  return (
    <div>
      <h2 className="text-gradient-primary text-2xl font-black mb-5">Your suppliers</h2>
      {suppliers.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Farms you buy from appear here, with how many orders each has delivered.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {suppliers.map((s) => {
            const pct = Math.round((s.delivered / s.deals) * 100);
            return (
              <Card key={s.name} className="glass-panel">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-bold text-sm shrink-0" aria-hidden="true">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.crops.join(", ")}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg border border-border/60 bg-background/70 p-2">
                      <p className="text-xs text-muted-foreground">Orders</p>
                      <p className="font-black">{s.deals}</p>
                    </div>
                    <div className="rounded-lg border border-border/60 bg-background/70 p-2">
                      <p className="text-xs text-muted-foreground">Delivered</p>
                      <p className="font-black">{s.delivered}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Delivered so far</span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" aria-label={`${pct}% of orders from ${s.name} delivered`} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
