import { useRef, useState } from 'react'
import { UploadCloud, Download, Sparkles, FileSpreadsheet, CheckCircle2 } from 'lucide-react'
import type { Order, OrderInput, Prediction } from '../types'
import { predictRisk } from '../lib/predictionEngine'
import { parseCsvFile, generateSampleCsv, downloadTextFile, generateDemoRows } from '../lib/csv'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import DataTable, { type Column } from '../components/ui/DataTable'
import { RiskBadge } from '../components/ui/Badge'
import { formatCurrency } from '../lib/format'

interface BulkRow {
  input: OrderInput
  prediction: Prediction
}

export default function BulkPrediction() {
  const [rows, setRows] = useState<BulkRow[]>([])
  const [processing, setProcessing] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [selectedRow, setSelectedRow] = useState<BulkRow | null>(null)
  const [riskFilter, setRiskFilter] = useState('All')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { addBulkOrders } = useData()
  const { showToast } = useToast()

  const processInputs = async (inputs: OrderInput[]) => {
    setProcessing(true)
    await new Promise((r) => setTimeout(r, 700))
    const processed = inputs.map((input) => ({ input, prediction: predictRisk(input) }))
    setRows(processed)
    setProcessing(false)
    showToast(`Processed ${processed.length} orders through the AI risk engine.`, 'success')
  }

  const handleFile = async (file: File) => {
    try {
      const inputs = await parseCsvFile(file)
      if (inputs.length === 0) {
        showToast('No valid rows found in the CSV file.', 'error')
        return
      }
      await processInputs(inputs)
    } catch (e) {
      showToast('Failed to parse CSV file. Please check the format.', 'error')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const loadDemo = async () => {
    const demo = generateDemoRows(25)
    await processInputs(demo)
  }

  const downloadSample = () => {
    const csv = generateSampleCsv(15)
    downloadTextFile('cod_shield_sample.csv', csv, 'text/csv')
    showToast('Sample CSV downloaded.', 'info')
  }

  const addAllToOrders = () => {
    if (rows.length === 0) return
    const added: Order[] = addBulkOrders(rows.map((r) => ({ input: r.input, prediction: r.prediction })))
    showToast(`${added.length} orders added to Order History.`, 'success')
    setRows([])
  }

  const priorityFor = (row: BulkRow): string => {
    const { riskScore } = row.prediction
    const value = row.input.orderValue
    if (riskScore > 65 && value > 2000) return 'Urgent'
    if (riskScore > 65) return 'High'
    if (riskScore > 35) return 'Medium'
    return 'Low'
  }

  const filteredRows = rows.filter((r) => riskFilter === 'All' || r.prediction.riskCategory === riskFilter)

  const columns: Column<BulkRow>[] = [
    { key: 'customer', header: 'Customer', accessor: (r) => r.input.customerName, sortable: true },
    { key: 'city', header: 'City', accessor: (r) => r.input.city, sortable: true },
    { key: 'category', header: 'Category', accessor: (r) => r.input.category, sortable: true },
    {
      key: 'value',
      header: 'Order Value',
      accessor: (r) => r.input.orderValue,
      sortable: true,
      render: (r) => formatCurrency(r.input.orderValue),
    },
    {
      key: 'risk',
      header: 'Risk %',
      accessor: (r) => r.prediction.riskScore,
      sortable: true,
      render: (r) => <span className="font-semibold">{r.prediction.riskScore}%</span>,
    },
    {
      key: 'category_badge',
      header: 'Risk Category',
      accessor: (r) => r.prediction.riskCategory,
      sortable: true,
      render: (r) => <RiskBadge category={r.prediction.riskCategory} size="sm" />,
    },
    { key: 'priority', header: 'Priority', accessor: (r) => priorityFor(r), sortable: true },
    {
      key: 'recommendation',
      header: 'Recommendation',
      accessor: (r) => r.prediction.suggestedActions[0]?.action ?? '-',
      render: (r) => <span className="text-xs">{r.prediction.suggestedActions[0]?.action ?? '-'}</span>,
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragActive(true)
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center text-center transition-colors ${
            dragActive ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-slate-700'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-500 mb-4">
            <UploadCloud size={26} />
          </div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">Drag & drop your CSV file here</h3>
          <p className="text-sm text-gray-400 mt-1 mb-5">or click below to browse. Columns should match the OrderInput schema.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button icon={<FileSpreadsheet size={16} />} onClick={() => fileInputRef.current?.click()}>
              Choose CSV File
            </Button>
            <Button variant="outline" icon={<Download size={16} />} onClick={downloadSample} type="button">
              Download Sample CSV
            </Button>
            <Button variant="secondary" icon={<Sparkles size={16} />} onClick={loadDemo} type="button">
              Load Demo Dataset
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
              e.target.value = ''
            }}
          />
        </div>
      </Card>

      {processing && (
        <Card>
          <div className="flex items-center gap-3 py-4 justify-center">
            <div className="w-6 h-6 rounded-full border-4 border-primary-100 border-t-primary-500 animate-spin" />
            <p className="text-sm text-gray-500">Running orders through the AI risk engine...</p>
          </div>
        </Card>
      )}

      {!processing && rows.length > 0 && (
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Bulk Prediction Results</h3>
              <p className="text-xs text-gray-400 mt-0.5">{rows.length} orders processed</p>
            </div>
            <Button icon={<CheckCircle2 size={16} />} onClick={addAllToOrders}>
              Add All to Orders
            </Button>
          </div>
          <DataTable
            columns={columns}
            data={filteredRows}
            rowKey={(r) => r.input.phone + r.input.pincode + r.input.customerName + Math.random()}
            searchPlaceholder="Search by customer, city, category..."
            searchFn={(r, q) =>
              r.input.customerName.toLowerCase().includes(q) ||
              r.input.city.toLowerCase().includes(q) ||
              r.input.category.toLowerCase().includes(q)
            }
            onRowClick={(r) => setSelectedRow(r)}
            filtersSlot={
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="All">All Risk Levels</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            }
          />
        </Card>
      )}

      <Modal open={!!selectedRow} onClose={() => setSelectedRow(null)} title={selectedRow?.input.customerName}>
        {selectedRow && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <RiskBadge category={selectedRow.prediction.riskCategory} />
              <span className="text-sm text-gray-500">{selectedRow.prediction.riskScore}% risk score</span>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Reasons</h4>
              <ul className="space-y-1.5">
                {selectedRow.prediction.reasons.map((r, i) => (
                  <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex gap-2">
                    <span className="text-primary-500">•</span> {r}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-2 border-t border-gray-100 dark:border-slate-800">
              {selectedRow.prediction.aiExplanation}
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
