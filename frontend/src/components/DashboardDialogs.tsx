'use client'

import { useDashboard } from './DashboardProvider'
import CreatePortfolioModal from './create/CreatePortfolioModal'

export function DashboardDialogs() {
  const { isCreateDialogOpen, setCreateDialogOpen, createInitialTemplate, resumes } = useDashboard()
  
  return (
    <CreatePortfolioModal 
      open={isCreateDialogOpen} 
      onOpenChange={setCreateDialogOpen} 
      resumes={resumes} 
      initialTemplate={createInitialTemplate}
    />
  )
}
