import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import Card from '../components/ui/Card'
import DataTable, { type Column } from '../components/ui/DataTable'
import { RiskBadge } from '../components/ui/Badge'
import type { Order } from '../types'
import { formatCurrency, formatDate } from '../lib/format'

export default function OrderHistory() {
  const { orders } = useData()
  const navigate = useNavigate()
  const [riskFilter, setRiskFilter] = useState('All')
  const [cityFilter, setCityFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [paymentFilter, setPaymentFilter] = useState('All')

  const cities = Array.from(new Set(orders.map((o) => o.city))).sort()
  const categories = Array.from(new Set(orders.map((o) => o.category))).sort()

  const filtered = orders.filter(
    (o) =>
      (riskFilter === 'All' || o.prediction.riskCategory === riskFilter) &&
      (cityFilter === 'All' || o.city === cityFilter) &&
      (categoryFilter === 'All' || o.category === categoryFilter) &&
      (paymentFilter === 'All' || o.paymentType === paymentFilter),
  )

  const columns: Column<Order>[] = [
    { key: 'id', header: 'Order ID', accessor: (o) => o.id, sortable: true },
    { key: 'customer', header: 'Customer', accessor: (o) => o.customerName, sortable: true },
    { key: 'city', header: 'City', accessor: (o) => o.city, sortable: true },
    { key: 'category', header: 'Category', accessor: (o) => o.category, sortable: true },
    { key: 'payment', header: 'Payment', accessor: (o) => o.paymentType, sortable: true },
    { key: 'value', header: 'Value', accessor: (o) => o.orderValue, sortable: true, render: (o) => formatCurrency(o.orderValue) },
    {
      key: 'risk',
      header: 'Risk',
      accessor: (o) => o.prediction.riskScore,
      sortable: true,
      render: (o) => <RiskBadge category={o.prediction.riskCategory} size="sm" />,
    },
    { key: 'date', header: 'Date', accessor: (o) => new Date(o.createdAt).getTime(), sortable: true, render: (o) => formatDate(o.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Order History</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{orders.length} total orders tracked in the system.</p>
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(o) => o.id}
          searchPlaceholder="Search by customer, order ID, phone..."
          searchFn={(o, q) => o.customerName.toLowerCase().includes(q) || o.id.toLowerCase().includes(q) || o.phone.includes(q)}
          onRowClick={(o) => navigate(`/orders/${o.id}`)}
          pageSize={12}
          filtersSlot={
            <div className="flex flex-wrap gap-2">
              <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="All">All Risk</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="All">All Payments</option>
                <option value="COD">COD</option>
                <option value="Prepaid">Prepaid</option>
              </select>
            </div>
          }
        />
      </Card>
    </div>
  )
}
