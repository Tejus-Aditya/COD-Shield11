import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  PackageCheck,
  Truck,
  ShieldAlert,
  MapPin,
  Phone,
  User,
  Star,
  Route,
  ArrowLeft,
  CircleCheck,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import { RiskBadge } from '../components/ui/Badge'
import GaugeMeter from '../components/charts/GaugeMeter'
import SuggestedActionCard from '../components/ui/SuggestedActionCard'
import { formatCurrency, formatDateTime, formatPercent } from '../lib/format'

export default function OrderDetails() {
  const { id } = useParams<{ id: string }>()
  const { orders } = useData()
  const order = orders.find((o) => o.id === id)

  if (!order) {
    return (
      <Card>
        <EmptyState
          icon={<ShieldAlert size={26} />}
          title="Order not found"
          description="This order may have been removed or the ID is incorrect."
          action={
            <Link to="/orders" className="text-primary-600 font-medium text-sm flex items-center gap-1">
              <ArrowLeft size={14} /> Back to Order History
            </Link>
          }
        />
      </Card>
    )
  }

  const relatedOrders = orders.filter((o) => o.phone === order.phone && o.id !== order.id)

  const steps = [
    { label: 'Order Placed', icon: PackageCheck, done: true },
    { label: 'Processing', icon: PackageCheck, done: true },
    { label: 'Shipped', icon: Truck, done: true },
    {
      label: order.prediction.riskCategory === 'High' ? 'Risk Flagged' : 'Delivered',
      icon: order.prediction.riskCategory === 'High' ? ShieldAlert : CircleCheck,
      done: true,
      risky: order.prediction.riskCategory === 'High',
    },
  ]

  return (
    <div className="space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600">
        <ArrowLeft size={14} /> Back to Order History
      </Link>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{order.customerName}</h2>
            <p className="text-sm text-gray-400">
              {order.id} &middot; Placed {formatDateTime(order.createdAt)}
            </p>
          </div>
          <RiskBadge category={order.prediction.riskCategory} />
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-5">Order Timeline</h3>
        <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-2">
          {steps.map((step, idx) => (
            <div key={step.label} className="flex sm:flex-col items-center gap-3 sm:gap-2 flex-1 relative">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  step.risky ? 'bg-red-100 text-red-500' : 'bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300'
                }`}
              >
                <step.icon size={18} />
              </div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-300 sm:text-center">{step.label}</p>
              {idx < steps.length - 1 && <div className="hidden sm:block absolute top-5 left-1/2 w-full h-0.5 bg-gray-200 dark:bg-slate-700" />}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <User size={16} /> Customer Profile
          </h3>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-400 flex items-center gap-1.5">
                <Phone size={13} /> Phone
              </dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.phone}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Previous Orders</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.orderHistoryCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Previous Returns</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.previousReturns}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Cancelled Orders</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.cancelledOrders}</dd>
            </div>
            {relatedOrders.length > 0 && (
              <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
                <p className="text-gray-400 mb-2">Other Orders From This Customer ({relatedOrders.length})</p>
                <div className="space-y-1.5">
                  {relatedOrders.slice(0, 4).map((r) => (
                    <Link
                      key={r.id}
                      to={`/orders/${r.id}`}
                      className="flex items-center justify-between text-xs bg-gray-50 dark:bg-slate-800 rounded-lg px-2.5 py-2 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                    >
                      <span className="text-gray-600 dark:text-gray-300">{r.id}</span>
                      <RiskBadge category={r.prediction.riskCategory} size="sm" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </dl>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <MapPin size={16} /> Delivery Details
          </h3>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-400">Pincode</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.pincode}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">City / State</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">
                {order.city}, {order.state}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Zone</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.zone}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400 flex items-center gap-1.5">
                <Route size={13} /> Distance
              </dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.distanceKm} km</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400 flex items-center gap-1.5">
                <Star size={13} /> Partner Rating
              </dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.partnerRating.toFixed(1)} / 5</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Delivery Attempts</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.deliveryAttempts}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Order Value</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{formatCurrency(order.orderValue)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Payment Type</dt>
              <dd className="text-gray-700 dark:text-gray-200 font-medium">{order.paymentType}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Risk Explanation</h3>
        <ul className="space-y-2 mb-4">
          {order.prediction.reasons.map((r, i) => (
            <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex gap-2">
              <span className="text-primary-500 mt-0.5">•</span> {r}
            </li>
          ))}
        </ul>
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed bg-primary-50/50 dark:bg-primary-900/10 rounded-xl p-4">
          {order.prediction.aiExplanation}
        </p>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="flex flex-col items-center">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 self-start">Probability Breakdown</h3>
          <GaugeMeter value={order.prediction.riskScore} label="Overall Risk" />
          <div className="grid grid-cols-2 gap-3 w-full mt-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">RTO Probability</span>
                <span className="font-semibold text-red-500">{formatPercent(order.prediction.rtoProbability)}</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${order.prediction.rtoProbability}%` }}
                  className="h-full bg-red-400 rounded-full"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Delivery Success</span>
                <span className="font-semibold text-emerald-500">{formatPercent(order.prediction.deliverySuccessProbability)}</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${order.prediction.deliverySuccessProbability}%` }}
                  className="h-full bg-emerald-400 rounded-full"
                />
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Suggested Interventions</h3>
          <div className="space-y-3">
            {order.prediction.suggestedActions.map((a, i) => (
              <SuggestedActionCard key={i} action={a} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
