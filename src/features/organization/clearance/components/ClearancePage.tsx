"use client"

import { useState, useEffect } from "react"

// UI Components
import { PageHeader } from "@/components/organization/general/PageHeader"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { DataPagination } from "@/components/organization/general/DataPagination"
import { PaymentReviewDialog } from "@/components/organization/receipt/PaymentReviewDialog"
import PaymentReceiptDialog from "@/components/organization/receipt/PaymentReceiptDialog"

// Local Components & Hooks 
import { ClearanceStats } from "./ClearanceStats"
import { ClearanceFilters } from "./ClearanceFilters"
import { useClearancePage } from "../hooks/useClearancePage"
import { ClearanceCard } from "./ClearanceCard"
import { ClearanceTable } from "./ClearanceTable"
import { ClearanceUninitializedState } from "./ClearanceUninitializedState"
import { BulkClearanceDialog } from "./BulkClearanceDialog"
import { LogManualPaymentDialog } from "./LogManualPaymentDialog"
import { ExportPastClearancesDialog } from "./ExportPastClearancesDialog"
import { CardGridSkeleton } from "@/components/organization/skeleton/CardGridSkeleton"
import { ITEMS_PER_PAGE } from "../config"

interface ClearancePageProps {
  orgId: string | undefined
}

export default function ClearancePage({ orgId }: ClearancePageProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [isInitializeOpen, setIsInitializeOpen] = useState(false)

  const {
    clearances,
    loading,
    filtered,
    paginated,
    totalPages,
    totalCount,
    reviewData,
    isReviewPending,
    stats, 
    search,
    AY,
    sem,
    setSearch,
    filterStatus,
    setFilterStatus,
    viewMode,
    setViewMode,
    currentPage,
    setCurrentPage,
    isProcessing,
    paymentReviewOpen,
    setPaymentReviewOpen,
    logPaymentOpen,
    setLogPaymentOpen,
    logPaymentTarget,
    receiptOpen,
    setReceiptOpen,
    receiptData,
    selection,
    openPaymentReview,
    handleApprovePayment,
    handleRejectPayment,
    handleViewReviewReceipt,
    openLogPayment,
    handleLogPayment,
    hardRefresh,
    hasNextPage,
    needsSeed,
    isExporting,
    pastExportOpen,
    setPastExportOpen,
    isExportingPast,
    activeTermStartDate,
    handleExport,
    handleExportPastTermCleared,
  } = useClearancePage(orgId)

  useEffect(() => {
    setSearchTerm(search)
  }, [search])

  const handleSearchCommit = () => {
    setSearch(searchTerm)
    setCurrentPage(1)
  }

  const handleSearchClear = () => {
    setSearchTerm("")
    setSearch("")
    setCurrentPage(1)
  }

  const handleRefresh = () => {
    setCurrentPage(1)
    setFilterStatus("all")
    handleSearchClear()
    hardRefresh()
  }

  return (
    <div className="flex flex-col gap-6 pb-5 lg:pb-0">
      <PageHeader
        variant="admin"
        title="Clearance Management"
        context={`${sem} Semester · A.Y. ${AY}`}
        description="Review and manage student clearance statuses"
      />

      <ClearanceStats stats={stats} />

      <ClearanceFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchCommit={handleSearchCommit}
        onSearchClear={handleSearchClear}
        filterStatus={filterStatus}
        onFilterChange={setFilterStatus}
        viewMode={viewMode}
        onViewChange={setViewMode}
        onRefresh={handleRefresh}
        onExport={handleExport}
        onOpenPastTermExport={() => setPastExportOpen(true)}
        isExporting={isExporting || isExportingPast}
        isLoading={loading}
        disabled={loading}
      />

      <Card className="border-border bg-card">
        <CardHeader></CardHeader>

        <CardContent>
          {/* Nothing exists to list until the term's roster is seeded, so the
              notice replaces the table rather than sitting above it — the same
              shape the fines page uses. */}
          {needsSeed && !loading ? (
            <ClearanceUninitializedState
              onInitializeClick={() => setIsInitializeOpen(true)}
            />
          ) : viewMode === "card" ? (
            loading && clearances.length === 0 ? (
              <CardGridSkeleton count={6} />
            ) : paginated.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">No clearance records found.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paginated.map(c => (
                  <ClearanceCard
                    key={c.id}
                    clearance={c}
                    onReviewPayment={openPaymentReview}
                    onLogPayment={openLogPayment}
                  />
                ))}
              </div>
            )
          ) : (
            <ClearanceTable
              paginated={paginated}
              onReviewPayment={openPaymentReview}
              onLogPayment={openLogPayment}
              isLoading={loading && clearances.length === 0}
            />
          )}
          {!needsSeed && (
            <DataPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalCount}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              hasNextPage={hasNextPage}
            />
          )}
        </CardContent>
      </Card>

      <BulkClearanceDialog
        open={isInitializeOpen}
        onOpenChange={setIsInitializeOpen}
        onSuccess={handleRefresh}
      />

      <PaymentReviewDialog
        open={paymentReviewOpen}
        onOpenChange={setPaymentReviewOpen}
        title={
          isReviewPending
            ? "Review Payment Submission"
            : "Verified Payment Details"
        }
        description={
          isReviewPending
            ? "Review the payment details and approve or reject the submission."
            : "View the verified payment details and uploaded proof of payment."
        }
        data={reviewData}
        onApprove={isReviewPending ? handleApprovePayment : undefined}
        onReject={isReviewPending ? handleRejectPayment : undefined}
        onViewReceipt={!isReviewPending ? handleViewReviewReceipt : undefined}
        isProcessing={isProcessing}
      />

      <LogManualPaymentDialog
        open={logPaymentOpen}
        onOpenChange={setLogPaymentOpen}
        target={logPaymentTarget}
        selection={selection}
        isProcessing={isProcessing}
        onLogPayment={handleLogPayment}
      />

      <PaymentReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        data={receiptData}
      />

      <ExportPastClearancesDialog
        open={pastExportOpen}
        onOpenChange={setPastExportOpen}
        defaultSinceDate={activeTermStartDate}
        isExporting={isExportingPast}
        onExport={handleExportPastTermCleared}
      />
    </div>
  )
}