#!/bin/bash

set -e

echo "📁 Creating folder structure..."
mkdir -p src/roles/user/pages
mkdir -p src/roles/user/components/{cards,charts,modals,table,launcher,shared}
mkdir -p src/shared/{context,scripts,styles}

echo "🚚 Moving pages..."
mv src/Dashboard.tsx src/roles/user/pages/Dashboard.tsx 2>/dev/null || true

echo "🚚 Moving context..."
mv src/SinfoContext.tsx src/shared/context/SinfoContext.tsx 2>/dev/null || true
mv src/bar/useContext/*.tsx src/shared/context/ 2>/dev/null || true
rm -rf src/bar/useContext

echo "🚚 Moving cards and charts..."
mv src/board/SinfoCard.tsx src/roles/user/components/cards/SinfoCard.tsx 2>/dev/null || true
mv src/board/SqueueCard.tsx src/roles/user/components/cards/SqueueCard.tsx 2>/dev/null || true
mv src/bar/*.tsx src/roles/user/components/charts/ 2>/dev/null || true

echo "🚚 Moving tables..."
mv src/board/SinfoTable.tsx src/roles/user/components/table/SinfoTable.tsx 2>/dev/null || true
mv src/board/SqueueTable.tsx src/roles/user/components/table/SqueueTable.tsx 2>/dev/null || true

echo "🚚 Moving modals..."
mv src/bardropmenu/*.tsx src/roles/user/components/modals/ 2>/dev/null || true

echo "🚚 Moving launcher tools..."
mv src/execute/ExecutePannle.tsx src/roles/user/components/launcher/ExecutePanel.tsx 2>/dev/null || true
mv src/execute/SallocLauncher.tsx src/roles/user/components/launcher/SallocLauncher.tsx 2>/dev/null || true
mv src/execute/SbatchLauncher.tsx src/roles/user/components/launcher/SbatchLauncher.tsx 2>/dev/null || true
mv src/execute/SbatchSelectFiles.tsx src/roles/user/components/launcher/SbatchSelectFiles.tsx 2>/dev/null || true
mv src/execute/SbatchUploadFile.tsx src/roles/user/components/launcher/SbatchUploadFile.tsx 2>/dev/null || true
mv src/execute/SrunLauncher.tsx src/roles/user/components/launcher/SrunLauncher.tsx 2>/dev/null || true
mv src/execute/PdshCommandModal.tsx src/roles/user/components/modals/PdshCommandModal.tsx 2>/dev/null || true
rm -rf src/execute

echo "🚚 Moving shared component..."
mv src/Dashbar.tsx src/roles/user/components/shared/Dashbar.tsx 2>/dev/null || true

echo "🚚 Moving backend scripts..."
mv src/salloc.sh src/shared/scripts/salloc.sh 2>/dev/null || true
mv src/sreport.sh src/shared/scripts/sreport.sh 2>/dev/null || true
mv src/ClusterCpuMemoryStorageLoad.sh src/shared/scripts/ClusterCpuMemoryStorageLoad.sh 2>/dev/null || true
mv src/backendscripts/getcpu.sh src/shared/scripts/getcpu.sh 2>/dev/null || true
mv src/backendscripts/slurmadduser.sh src/shared/scripts/slurmadduser.sh 2>/dev/null || true
rm -rf src/backendscripts

echo "🎨 Moving style file..."
mv src/app.scss src/shared/styles/custom.scss 2>/dev/null || true

echo "✅ Migration complete. Please check your import paths."

