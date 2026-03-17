const STORAGE_KEY = "huahong-demo-data-v1";
const seedData = window.HUAHONG_DATA;

const state = {
  currentView: "dashboard",
  purchaseFilter: "all",
  selectedPurchaseId: "PR20260317003",
  selectedReceivingId: "RR20260317001",
  selectedInventoryId: "IT20260317002",
  selectedBatchNo: "FLSQ20260317B",
  editorOpen: false,
  editorTab: "purchase",
  editingPurchaseId: "PR20260317003",
  editingMaterialId: "M002",
  editingSupplierId: "S002",
  syncMessage: ""
};

const viewMeta = {
  dashboard: { title: "首页总览", subtitle: "查看待办、低库存预警和最近业务流转，快速定位最耗时的流程环节。" },
  purchase: { title: "采购申请", subtitle: "采购单自动带出供应商、物料和金额，让申请、审批、跟进集中在一个页面完成。" },
  receiving: { title: "到货验收", subtitle: "仓库收货和质检联动展示，待检、合格、不合格一眼可见，减少微信群来回确认。" },
  inventory: { title: "仓库入库", subtitle: "按批次查看入库状态和库位，避免人工翻表找记录。" },
  trace: { title: "批次追溯", subtitle: "从批次号反查采购、验收、入库位置和责任人，支持合规留痕与复盘。" }
};

const statusMap = {
  draft: { label: "草稿", className: "draft" },
  pending_approval: { label: "待审批", className: "pending" },
  approved: { label: "已批准", className: "approved" },
  receiving: { label: "验收中", className: "processing" },
  passed: { label: "已通过", className: "approved" },
  pending_inspection: { label: "待质检", className: "pending" },
  completed: { label: "已入库", className: "approved" },
  waiting_quality_release: { label: "待放行", className: "pending" },
  in_progress: { label: "处理中", className: "processing" },
  pending: { label: "待处理", className: "pending" }
};

function $(selector) {
  return document.querySelector(selector);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return clone(seedData);
  try {
    return JSON.parse(saved);
  } catch {
    return clone(seedData);
  }
}

let data = loadData();

function persistData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function refreshData() {
  data = loadData();
}

function formatCurrency(value) {
  return `RMB ${Number(value || 0).toLocaleString("zh-CN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function getUser(id) {
  return data.users.find((item) => item.id === id);
}

function getSupplier(id) {
  return data.suppliers.find((item) => item.id === id);
}

function getMaterial(id) {
  return data.materials.find((item) => item.id === id);
}

function getApprovalByBusinessId(id) {
  return data.approvalTasks.find((item) => item.businessId === id);
}

function getReceivingByPurchaseId(id) {
  return data.receivingRecords.find((item) => item.purchaseRequestId === id);
}

function getStatusBadge(status) {
  const meta = statusMap[status] || { label: status, className: "processing" };
  return `<span class="pill ${meta.className}">${meta.label}</span>`;
}

function recalcDashboard() {
  const pendingApproval = data.purchaseRequests.filter((item) => item.status === "pending_approval").length;
  const pendingInspection = data.receivingRecords.filter((item) => item.status === "pending_inspection").length;
  const waitingInbound = data.inventoryTransactions.filter((item) => item.status === "waiting_quality_release").length;
  const lowStockMaterials = data.materials
    .filter((item) => Number(item.currentStock) < Number(item.safetyStock))
    .map((item) => ({
      materialId: item.id,
      materialName: item.name,
      currentStock: Number(item.currentStock),
      safetyStock: Number(item.safetyStock)
    }));

  data.dashboardSummary = {
    date: new Date().toISOString().slice(0, 10),
    todoCounts: {
      pendingApproval,
      pendingInspection,
      waitingInbound,
      lowStockMaterials: lowStockMaterials.length
    },
    lowStockMaterials,
    recentActivities: [
      `${data.purchaseRequests[0]?.id || "NO-PR"} has been loaded for editing.`,
      `${data.receivingRecords[0]?.id || "NO-RR"} is ready for receiving inspection demo.`,
      `${data.inventoryTransactions[0]?.id || "NO-IT"} is available for batch trace demo.`
    ]
  };
}

function getFilteredRequests() {
  if (state.purchaseFilter === "all") return data.purchaseRequests;
  return data.purchaseRequests.filter((item) => item.status === state.purchaseFilter);
}

function setView(view) {
  state.currentView = view;
  document.querySelectorAll(".view").forEach((node) => node.classList.toggle("active", node.id === `${view}-view`));
  document.querySelectorAll(".nav-link").forEach((node) => node.classList.toggle("active", node.dataset.view === view));
  $("#page-title").textContent = viewMeta[view].title;
  $("#page-subtitle").textContent = viewMeta[view].subtitle;
}

function renderDashboard() {
  const summary = data.dashboardSummary;
  $("#dashboard-view").innerHTML = `
    <div class="stats-grid">
      <article class="stat-card"><p>待审批单据</p><strong>${summary.todoCounts.pendingApproval}</strong></article>
      <article class="stat-card"><p>待质检记录</p><strong>${summary.todoCounts.pendingInspection}</strong></article>
      <article class="stat-card"><p>待入库放行</p><strong>${summary.todoCounts.waitingInbound}</strong></article>
      <article class="stat-card"><p>低库存药材</p><strong>${summary.todoCounts.lowStockMaterials}</strong></article>
    </div>
    <div class="card-grid">
      <article class="panel">
        <div class="section-heading"><h3 class="section-title">低库存预警</h3><span class="muted">${summary.date}</span></div>
        <table class="material-table">
          <thead><tr><th>药材</th><th>当前库存</th><th>安全库存</th><th>建议动作</th></tr></thead>
          <tbody>
            ${summary.lowStockMaterials
              .map((item) => `<tr><td>${item.materialName}</td><td>${item.currentStock} kg</td><td>${item.safetyStock} kg</td><td><span class="pill pending">需补货</span></td></tr>`)
              .join("") || `<tr><td colspan="4" class="muted">当前没有低库存预警</td></tr>`}
          </tbody>
        </table>
      </article>
      <article class="panel">
        <div class="section-heading"><h3 class="section-title">最近动态</h3><span class="muted">自动汇总</span></div>
        <div class="activity-list">
          ${summary.recentActivities.map((activity, index) => `<div class="activity-item"><strong>动态 ${index + 1}</strong><span>${activity}</span></div>`).join("")}
        </div>
      </article>
    </div>
  `;
}

function renderPurchaseDetail(request) {
  const supplier = getSupplier(request.supplierId);
  const requester = getUser(request.requestedBy);
  const approval = getApprovalByBusinessId(request.id);
  const receiving = getReceivingByPurchaseId(request.id);
  return `
    <div class="detail-top">
      <div>
        <h3>${request.id}</h3>
        <div class="meta-line"><span>申请人 ${requester?.name || "-"}</span><span>${request.department}</span><span>${request.requestDate}</span></div>
      </div>
      ${getStatusBadge(request.status)}
    </div>
    <div class="detail-grid">
      <div class="detail-stat"><span>供应商</span><strong>${supplier?.name || "-"}</strong></div>
      <div class="detail-stat"><span>联系人</span><strong>${supplier ? `${supplier.contactName} / ${supplier.contactPhone}` : "-"}</strong></div>
      <div class="detail-stat"><span>申请金额</span><strong>${formatCurrency(request.totalAmount)}</strong></div>
      <div class="detail-stat"><span>当前环节</span><strong>${approval ? approval.currentStep : "等待提交"}</strong></div>
    </div>
    <div class="section-heading"><h3 class="section-title">申请明细</h3><span class="muted">${request.items.length} 项物料</span></div>
    <table class="data-table">
      <thead><tr><th>药材</th><th>数量</th><th>单价</th><th>金额</th></tr></thead>
      <tbody>
        ${request.items.map((item) => `<tr><td>${item.materialName}</td><td>${item.quantity} ${item.unit}</td><td>${formatCurrency(item.unitPrice)}</td><td>${formatCurrency(item.amount)}</td></tr>`).join("")}
      </tbody>
    </table>
    <div class="section-heading"><h3 class="section-title">流程进度</h3><span class="muted">${approval ? approval.status : "draft"}</span></div>
    <div class="timeline">
      ${
        approval && approval.timeline.length
          ? approval.timeline
              .map((item) => `<div class="timeline-item"><strong>${item.step}</strong><div class="meta-line"><span>${getUser(item.assigneeId)?.name || "-"}</span><span>${item.actionTime}</span></div><p class="muted">${item.comment}</p></div>`)
              .join("")
          : `<div class="timeline-item"><strong>尚未开始审批</strong><span class="muted">这张单据还没有进入正式审批流。</span></div>`
      }
    </div>
    ${receiving ? `<div class="trace-highlight">已关联到货记录 ${receiving.id}，批次号 ${receiving.batchNo}</div>` : ""}
  `;
}

function renderPurchaseView() {
  const requests = getFilteredRequests();
  const selected = data.purchaseRequests.find((item) => item.id === state.selectedPurchaseId) || requests[0];
  $("#purchase-view").innerHTML = `
    <div class="purchase-layout">
      <article class="list-card">
        <div class="section-heading">
          <h3 class="section-title">采购申请列表</h3>
          <div class="filters"><button class="chip-btn" id="new-purchase-btn">新增采购单</button></div>
        </div>
        <div class="filters">
          ${[["all", "全部"], ["pending_approval", "待审批"], ["receiving", "验收中"], ["approved", "已批准"], ["draft", "草稿"]]
            .map(([key, label]) => `<button class="chip-btn ${state.purchaseFilter === key ? "active" : ""}" data-filter="${key}">${label}</button>`)
            .join("")}
        </div>
        <div class="list-stack">
          ${
            requests.length
              ? requests
                  .map((request) => `<button class="request-card ${state.selectedPurchaseId === request.id ? "active" : ""}" data-request-id="${request.id}">
                        <div class="request-top">
                          <div>
                            <h3>${request.id}</h3>
                            <div class="meta-line"><span>${request.requestDate}</span><span>${getSupplier(request.supplierId)?.name || "-"}</span></div>
                          </div>
                          ${getStatusBadge(request.status)}
                        </div>
                        <p class="muted">${request.reason}</p>
                        <div class="meta-line"><span>${request.items.map((item) => item.materialName).join(" / ")}</span><span>金额 ${formatCurrency(request.totalAmount)}</span></div>
                      </button>`)
                  .join("")
              : `<div class="empty-state">当前筛选条件下没有单据</div>`
          }
        </div>
      </article>
      <article class="detail-card">${selected ? renderPurchaseDetail(selected) : `<div class="empty-state">请选择一张采购单查看详情</div>`}</article>
    </div>
  `;
}

function renderReceivingView() {
  const selected = data.receivingRecords.find((item) => item.id === state.selectedReceivingId) || data.receivingRecords[0];
  $("#receiving-view").innerHTML = `
    <div class="receiving-layout">
      <article class="list-card">
        <div class="section-heading"><h3 class="section-title">到货验收记录</h3><span class="muted">${data.receivingRecords.length} 条记录</span></div>
        <div class="list-stack">
          ${data.receivingRecords
            .map((record) => `<button class="request-card ${state.selectedReceivingId === record.id ? "active" : ""}" data-receiving-id="${record.id}">
                <div class="request-top">
                  <div>
                    <h3>${record.id}</h3>
                    <div class="meta-line"><span>${record.arrivalDate}</span><span>${getSupplier(record.supplierId)?.name || "-"}</span></div>
                  </div>
                  ${getStatusBadge(record.status)}
                </div>
                <div class="meta-line"><span>批次 ${record.batchNo}</span><span>${record.items.map((item) => item.materialName).join(" / ")}</span></div>
              </button>`)
            .join("")}
        </div>
      </article>
      <article class="detail-card">
        ${
          selected
            ? `
              <div class="detail-top">
                <div>
                  <h3>${selected.id}</h3>
                  <div class="meta-line"><span>批次 ${selected.batchNo}</span><span>${selected.arrivalDate}</span></div>
                </div>
                ${getStatusBadge(selected.status)}
              </div>
              <div class="detail-grid">
                <div class="detail-stat"><span>供应商</span><strong>${getSupplier(selected.supplierId)?.name || "-"}</strong></div>
                <div class="detail-stat"><span>收货仓库</span><strong>${selected.warehouse}</strong></div>
                <div class="detail-stat"><span>收货人</span><strong>${getUser(selected.receivedBy)?.name || "-"}</strong></div>
                <div class="detail-stat"><span>质检人</span><strong>${getUser(selected.inspectorId)?.name || "-"}</strong></div>
              </div>
              <table class="data-table">
                <thead><tr><th>药材</th><th>到货数量</th><th>合格数量</th><th>不合格数量</th><th>备注</th></tr></thead>
                <tbody>
                  ${selected.items.map((item) => `<tr><td>${item.materialName}</td><td>${item.receivedQty} ${item.unit}</td><td>${item.qualifiedQty} ${item.unit}</td><td>${item.rejectedQty} ${item.unit}</td><td>${item.inspectionResult || "待质检填写"}</td></tr>`).join("")}
                </tbody>
              </table>
            `
            : `<div class="empty-state">请选择到货记录</div>`
        }
      </article>
    </div>
  `;
}

function renderInventoryView() {
  const selected = data.inventoryTransactions.find((item) => item.id === state.selectedInventoryId) || data.inventoryTransactions[0];
  $("#inventory-view").innerHTML = `
    <div class="inventory-layout">
      <article class="list-card">
        <div class="section-heading"><h3 class="section-title">入库流水</h3><span class="muted">${data.inventoryTransactions.length} 条流水</span></div>
        <div class="list-stack">
          ${data.inventoryTransactions
            .map((record) => `<button class="request-card ${state.selectedInventoryId === record.id ? "active" : ""}" data-inventory-id="${record.id}">
                  <div class="request-top">
                    <div>
                      <h3>${record.id}</h3>
                      <div class="meta-line"><span>${record.transactionDate}</span><span>${record.warehouse}</span></div>
                    </div>
                    ${getStatusBadge(record.status)}
                  </div>
                  <div class="meta-line"><span>${record.items.map((item) => item.materialName).join(" / ")}</span><span>${record.items.map((item) => item.locationCode).join(" / ")}</span></div>
                </button>`)
            .join("")}
        </div>
      </article>
      <article class="detail-card">
        ${
          selected
            ? `
              <div class="detail-top">
                <div>
                  <h3>${selected.id}</h3>
                  <div class="meta-line"><span>${selected.transactionDate}</span><span>${selected.warehouse}</span><span>操作人 ${getUser(selected.operatorId)?.name || "-"}</span></div>
                </div>
                ${getStatusBadge(selected.status)}
              </div>
              <table class="data-table">
                <thead><tr><th>药材</th><th>数量</th><th>批次号</th><th>库位</th></tr></thead>
                <tbody>${selected.items.map((item) => `<tr><td>${item.materialName}</td><td>${item.quantity} ${item.unit}</td><td>${item.batchNo}</td><td>${item.locationCode}</td></tr>`).join("")}</tbody>
              </table>
            `
            : `<div class="empty-state">请选择入库记录</div>`
        }
      </article>
    </div>
  `;
}

function getBatchOptions() {
  const set = new Set();
  data.receivingRecords.forEach((item) => set.add(item.batchNo));
  data.inventoryTransactions.forEach((record) => record.items.forEach((item) => set.add(item.batchNo)));
  return [...set];
}

function renderTraceView() {
  const receiving = data.receivingRecords.find((item) => item.batchNo === state.selectedBatchNo);
  const inventory = data.inventoryTransactions.find((record) => record.items.some((item) => item.batchNo === state.selectedBatchNo));
  const purchase = receiving ? data.purchaseRequests.find((item) => item.id === receiving.purchaseRequestId) : null;
  const supplier = receiving ? getSupplier(receiving.supplierId) : null;
  $("#trace-view").innerHTML = `
    <div class="section-heading"><h3 class="section-title">批次追溯查询</h3><div class="filters">${getBatchOptions()
      .map((batch) => `<button class="chip-btn ${state.selectedBatchNo === batch ? "active" : ""}" data-batch-no="${batch}">${batch}</button>`)
      .join("")}</div></div>
    <div class="trace-grid">
      <article class="trace-card"><div class="section-heading"><h3 class="section-title">采购来源</h3>${purchase ? getStatusBadge(purchase.status) : ""}</div>${purchase ? `<h4>${purchase.id}</h4><p class="muted">${purchase.reason}</p><div class="meta-line"><span>供应商 ${supplier?.name || "-"}</span><span>日期 ${purchase.requestDate}</span></div><div class="trace-highlight">申请金额 ${formatCurrency(purchase.totalAmount)}</div>` : `<div class="empty-state">未找到采购记录</div>`}</article>
      <article class="trace-card"><div class="section-heading"><h3 class="section-title">到货与质检</h3>${receiving ? getStatusBadge(receiving.status) : ""}</div>${receiving ? `<h4>${receiving.id}</h4><div class="meta-line"><span>批次 ${receiving.batchNo}</span><span>到货 ${receiving.arrivalDate}</span></div><p class="muted">${receiving.items.map((item) => `${item.materialName} ${item.receivedQty}${item.unit}`).join(" / ")}</p>` : `<div class="empty-state">未找到验收记录</div>`}</article>
      <article class="trace-card"><div class="section-heading"><h3 class="section-title">库存位置</h3>${inventory ? getStatusBadge(inventory.status) : ""}</div>${inventory ? `<h4>${inventory.id}</h4><div class="meta-line"><span>${inventory.warehouse}</span><span>${inventory.transactionDate}</span></div><p class="muted">${inventory.items.filter((item) => item.batchNo === state.selectedBatchNo).map((item) => `${item.materialName} -> ${item.locationCode}`).join(" / ")}</p>` : `<div class="empty-state">未找到库存记录</div>`}</article>
      <article class="trace-card"><div class="section-heading"><h3 class="section-title">流程价值</h3></div><p class="muted">这个页面适合演示给管理层看：同一个批次不需要翻 Excel、找纸质单据或问多个部门，系统直接展示采购来源、到货记录、质检状态和仓库位置。</p><div class="trace-highlight">这就是“减少填写 + 缩短流程”的可视化结果。</div></article>
    </div>
  `;
}

function purchaseFormValues(record) {
  const firstItem = record?.items?.[0];
  return {
    id: record?.id || generateId("PR"),
    requestDate: record?.requestDate || new Date().toISOString().slice(0, 10),
    department: record?.department || "生产部",
    requestedBy: record?.requestedBy || data.users[0].id,
    supplierId: record?.supplierId || data.suppliers[0].id,
    status: record?.status || "draft",
    priority: record?.priority || "medium",
    reason: record?.reason || "",
    materialId: firstItem?.materialId || data.materials[0].id,
    quantity: firstItem?.quantity || "",
    unitPrice: firstItem?.unitPrice || getMaterial(firstItem?.materialId || data.materials[0].id)?.lastPurchasePrice || "",
    unit: firstItem?.unit || getMaterial(firstItem?.materialId || data.materials[0].id)?.unit || "kg"
  };
}

function materialFormValues(record) {
  return {
    id: record?.id || generateId("M"),
    name: record?.name || "",
    category: record?.category || "根茎类",
    specification: record?.specification || "",
    unit: record?.unit || "kg",
    origin: record?.origin || "",
    defaultSupplierId: record?.defaultSupplierId || data.suppliers[0].id,
    lastPurchasePrice: record?.lastPurchasePrice || "",
    safetyStock: record?.safetyStock || "",
    currentStock: record?.currentStock || ""
  };
}

function supplierFormValues(record) {
  return {
    id: record?.id || generateId("S"),
    name: record?.name || "",
    contactName: record?.contactName || "",
    contactPhone: record?.contactPhone || "",
    province: record?.province || "",
    city: record?.city || "",
    address: record?.address || "",
    licenseNo: record?.licenseNo || "",
    rating: record?.rating || "A"
  };
}

function getExportPayload() {
  return {
    users: data.users,
    suppliers: data.suppliers,
    materials: data.materials,
    purchaseRequests: data.purchaseRequests,
    receivingRecords: data.receivingRecords,
    inventoryTransactions: data.inventoryTransactions,
    approvalTasks: data.approvalTasks,
    dashboardSummary: data.dashboardSummary
  };
}

function getExportFiles() {
  const payload = getExportPayload();
  return [
    { name: "users.json", content: JSON.stringify(payload.users, null, 2) },
    { name: "suppliers.json", content: JSON.stringify(payload.suppliers, null, 2) },
    { name: "materials.json", content: JSON.stringify(payload.materials, null, 2) },
    { name: "purchase-requests.json", content: JSON.stringify(payload.purchaseRequests, null, 2) },
    { name: "receiving-records.json", content: JSON.stringify(payload.receivingRecords, null, 2) },
    { name: "inventory-transactions.json", content: JSON.stringify(payload.inventoryTransactions, null, 2) },
    { name: "approval-tasks.json", content: JSON.stringify(payload.approvalTasks, null, 2) },
    { name: "dashboard-summary.json", content: JSON.stringify(payload.dashboardSummary, null, 2) },
    { name: "data.js", content: `window.HUAHONG_DATA = ${JSON.stringify(payload, null, 2)};\n` }
  ];
}

async function saveFilesWithPicker() {
  if (!window.showDirectoryPicker) {
    throw new Error("当前浏览器不支持目录写入，请改用下载导出。");
  }

  const dirHandle = await window.showDirectoryPicker();
  for (const file of getExportFiles()) {
    const target = await dirHandle.getFileHandle(file.name, { create: true });
    const writable = await target.createWritable();
    await writable.write(file.content);
    await writable.close();
  }
  state.syncMessage = "已写入你选择的文件夹。建议选择项目里的 mock-data 目录。";
}

function downloadBlob(filename, content, type = "application/json;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadAllFiles() {
  getExportFiles().forEach((file) => {
    const type = file.name.endsWith(".js") ? "application/javascript;charset=utf-8" : "application/json;charset=utf-8";
    downloadBlob(file.name, file.content, type);
  });
  state.syncMessage = "已下载导出文件。把它们覆盖到项目的 mock-data 目录即可。";
}

function renderEditor() {
  $("#modal-title").textContent = "数据编辑";
  renderPurchaseEditor();
  renderMaterialEditor();
  renderSupplierEditor();
  renderSyncEditor();
  $("#editor-modal").classList.toggle("hidden", !state.editorOpen);
  document.querySelectorAll("[data-editor-tab]").forEach((node) => node.classList.toggle("active", node.dataset.editorTab === state.editorTab));
  document.querySelectorAll(".editor-view").forEach((node) => node.classList.toggle("active", node.id === `editor-${state.editorTab}`));
}

function renderPurchaseEditor() {
  const selected = data.purchaseRequests.find((item) => item.id === state.editingPurchaseId);
  const values = purchaseFormValues(selected);
  $("#editor-purchase").innerHTML = `
    <div class="editor-layout">
      <div class="editor-list">
        <div class="section-heading"><h3 class="section-title">采购单</h3><button class="chip-btn" id="purchase-create">新建</button></div>
        ${data.purchaseRequests
          .map((item) => `<button class="editor-item ${item.id === state.editingPurchaseId ? "active" : ""}" data-edit-purchase="${item.id}"><strong>${item.id}</strong><div class="meta-line"><span>${item.requestDate}</span><span>${getSupplier(item.supplierId)?.name || "-"}</span></div></button>`)
          .join("")}
      </div>
      <div class="form-card">
        <h3 class="section-title">${selected ? "编辑采购单" : "新增采购单"}</h3>
        <p class="helper">先演示最常见的单物料采购录入，系统会自动计算金额。</p>
        <form id="purchase-form">
          <div class="form-grid">
            <div class="field"><label>单号</label><input name="id" value="${values.id}" required /></div>
            <div class="field"><label>申请日期</label><input type="date" name="requestDate" value="${values.requestDate}" required /></div>
            <div class="field"><label>部门</label><input name="department" value="${values.department}" required /></div>
            <div class="field"><label>申请人</label><select name="requestedBy">${data.users.map((item) => `<option value="${item.id}" ${item.id === values.requestedBy ? "selected" : ""}>${item.name} / ${item.role}</option>`).join("")}</select></div>
            <div class="field"><label>供应商</label><select name="supplierId">${data.suppliers.map((item) => `<option value="${item.id}" ${item.id === values.supplierId ? "selected" : ""}>${item.name}</option>`).join("")}</select></div>
            <div class="field"><label>状态</label><select name="status">${["draft", "pending_approval", "approved", "receiving"].map((item) => `<option value="${item}" ${item === values.status ? "selected" : ""}>${statusMap[item].label}</option>`).join("")}</select></div>
            <div class="field"><label>优先级</label><select name="priority">${["high", "medium", "low"].map((item) => `<option value="${item}" ${item === values.priority ? "selected" : ""}>${item}</option>`).join("")}</select></div>
            <div class="field"><label>药材</label><select name="materialId">${data.materials.map((item) => `<option value="${item.id}" ${item.id === values.materialId ? "selected" : ""}>${item.name}</option>`).join("")}</select></div>
            <div class="field"><label>数量</label><input type="number" step="0.01" name="quantity" value="${values.quantity}" required /></div>
            <div class="field"><label>单价</label><input type="number" step="0.01" name="unitPrice" value="${values.unitPrice}" required /></div>
          </div>
          <div class="form-grid full"><div class="field"><label>申请原因</label><textarea name="reason" required>${values.reason}</textarea></div></div>
          <div class="form-actions">
            <button class="primary-btn" type="submit">${selected ? "保存修改" : "创建采购单"}</button>
            ${selected ? `<button class="secondary-btn" type="button" id="purchase-delete">删除</button>` : ""}
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderMaterialEditor() {
  const selected = data.materials.find((item) => item.id === state.editingMaterialId);
  const values = materialFormValues(selected);
  $("#editor-material").innerHTML = `
    <div class="editor-layout">
      <div class="editor-list">
        <div class="section-heading"><h3 class="section-title">药材主数据</h3><button class="chip-btn" id="material-create">新建</button></div>
        ${data.materials
          .map((item) => `<button class="editor-item ${item.id === state.editingMaterialId ? "active" : ""}" data-edit-material="${item.id}"><strong>${item.name}</strong><div class="meta-line"><span>${item.id}</span><span>库存 ${item.currentStock} / 安全 ${item.safetyStock}</span></div></button>`)
          .join("")}
      </div>
      <div class="form-card">
        <h3 class="section-title">${selected ? "编辑药材" : "新增药材"}</h3>
        <form id="material-form">
          <div class="form-grid">
            <div class="field"><label>编码</label><input name="id" value="${values.id}" required /></div>
            <div class="field"><label>名称</label><input name="name" value="${values.name}" required /></div>
            <div class="field"><label>类别</label><input name="category" value="${values.category}" required /></div>
            <div class="field"><label>规格</label><input name="specification" value="${values.specification}" required /></div>
            <div class="field"><label>单位</label><input name="unit" value="${values.unit}" required /></div>
            <div class="field"><label>产地</label><input name="origin" value="${values.origin}" required /></div>
            <div class="field"><label>默认供应商</label><select name="defaultSupplierId">${data.suppliers.map((item) => `<option value="${item.id}" ${item.id === values.defaultSupplierId ? "selected" : ""}>${item.name}</option>`).join("")}</select></div>
            <div class="field"><label>最近采购价</label><input type="number" step="0.01" name="lastPurchasePrice" value="${values.lastPurchasePrice}" required /></div>
            <div class="field"><label>安全库存</label><input type="number" step="0.01" name="safetyStock" value="${values.safetyStock}" required /></div>
            <div class="field"><label>当前库存</label><input type="number" step="0.01" name="currentStock" value="${values.currentStock}" required /></div>
          </div>
          <div class="form-actions"><button class="primary-btn" type="submit">${selected ? "保存修改" : "创建药材"}</button></div>
        </form>
      </div>
    </div>
  `;
}

function renderSupplierEditor() {
  const selected = data.suppliers.find((item) => item.id === state.editingSupplierId);
  const values = supplierFormValues(selected);
  $("#editor-supplier").innerHTML = `
    <div class="editor-layout">
      <div class="editor-list">
        <div class="section-heading"><h3 class="section-title">供应商主数据</h3><button class="chip-btn" id="supplier-create">新建</button></div>
        ${data.suppliers
          .map((item) => `<button class="editor-item ${item.id === state.editingSupplierId ? "active" : ""}" data-edit-supplier="${item.id}"><strong>${item.name}</strong><div class="meta-line"><span>${item.contactName}</span><span>${item.rating} 级</span></div></button>`)
          .join("")}
      </div>
      <div class="form-card">
        <h3 class="section-title">${selected ? "编辑供应商" : "新增供应商"}</h3>
        <form id="supplier-form">
          <div class="form-grid">
            <div class="field"><label>编码</label><input name="id" value="${values.id}" required /></div>
            <div class="field"><label>名称</label><input name="name" value="${values.name}" required /></div>
            <div class="field"><label>联系人</label><input name="contactName" value="${values.contactName}" required /></div>
            <div class="field"><label>联系电话</label><input name="contactPhone" value="${values.contactPhone}" required /></div>
            <div class="field"><label>省份</label><input name="province" value="${values.province}" required /></div>
            <div class="field"><label>城市</label><input name="city" value="${values.city}" required /></div>
            <div class="field"><label>许可证号</label><input name="licenseNo" value="${values.licenseNo}" required /></div>
            <div class="field"><label>评级</label><select name="rating">${["A", "B", "C"].map((item) => `<option value="${item}" ${item === values.rating ? "selected" : ""}>${item}</option>`).join("")}</select></div>
          </div>
          <div class="form-grid full"><div class="field"><label>地址</label><textarea name="address" required>${values.address}</textarea></div></div>
          <div class="form-actions"><button class="primary-btn" type="submit">${selected ? "保存修改" : "创建供应商"}</button></div>
        </form>
      </div>
    </div>
  `;
}

function renderSyncEditor() {
  const files = getExportFiles();
  $("#editor-sync").innerHTML = `
    <div class="sync-grid">
      <article class="sync-card">
        <h4>直接写入文件夹</h4>
        <p class="helper">如果你用的是 Chrome、Edge 这类浏览器，可以直接选择本项目的 <code>mock-data</code> 文件夹，把当前系统里的数据写回本地文件。</p>
        <div class="sync-actions">
          <button class="primary-btn" id="sync-save-folder">选择文件夹并写入</button>
        </div>
        <div class="status-box">${state.syncMessage || "还没有执行同步。"}</div>
      </article>
      <article class="sync-card">
        <h4>下载导出文件</h4>
        <p class="helper">如果浏览器不支持目录写入，也可以直接下载所有导出文件，再把它们覆盖到项目的 <code>mock-data</code> 目录。</p>
        <ul class="sync-list">
          ${files.map((file) => `<li>${file.name}</li>`).join("")}
        </ul>
        <div class="sync-actions">
          <button class="secondary-btn" id="sync-download-files">下载全部文件</button>
        </div>
      </article>
    </div>
  `;
}

function generateId(prefix) {
  const stamp = Date.now().toString().slice(-8);
  return `${prefix}${stamp}`;
}

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function upsertById(list, record) {
  const index = list.findIndex((item) => item.id === record.id);
  if (index >= 0) list[index] = record;
  else list.unshift(record);
}

function bindDynamicEvents() {
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.onclick = () => {
      state.purchaseFilter = button.dataset.filter;
      const filtered = getFilteredRequests();
      if (!filtered.some((item) => item.id === state.selectedPurchaseId) && filtered[0]) state.selectedPurchaseId = filtered[0].id;
      renderAll();
    };
  });

  document.querySelectorAll("[data-request-id]").forEach((button) => {
    button.onclick = () => {
      state.selectedPurchaseId = button.dataset.requestId;
      renderAll();
    };
  });

  document.querySelectorAll("[data-receiving-id]").forEach((button) => {
    button.onclick = () => {
      state.selectedReceivingId = button.dataset.receivingId;
      renderAll();
    };
  });

  document.querySelectorAll("[data-inventory-id]").forEach((button) => {
    button.onclick = () => {
      state.selectedInventoryId = button.dataset.inventoryId;
      renderAll();
    };
  });

  document.querySelectorAll("[data-batch-no]").forEach((button) => {
    button.onclick = () => {
      state.selectedBatchNo = button.dataset.batchNo;
      renderAll();
    };
  });

  document.querySelectorAll("[data-editor-tab]").forEach((button) => {
    button.onclick = () => {
      state.editorTab = button.dataset.editorTab;
      renderEditor();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-edit-purchase]").forEach((button) => {
    button.onclick = () => {
      state.editingPurchaseId = button.dataset.editPurchase;
      renderEditor();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-edit-material]").forEach((button) => {
    button.onclick = () => {
      state.editingMaterialId = button.dataset.editMaterial;
      renderEditor();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-edit-supplier]").forEach((button) => {
    button.onclick = () => {
      state.editingSupplierId = button.dataset.editSupplier;
      renderEditor();
      bindDynamicEvents();
    };
  });

  $("#new-purchase-btn")?.addEventListener("click", () => {
    state.editorOpen = true;
    state.editorTab = "purchase";
    state.editingPurchaseId = "";
    renderEditor();
    bindDynamicEvents();
  });

  $("#purchase-create")?.addEventListener("click", () => {
    state.editingPurchaseId = "";
    renderEditor();
    bindDynamicEvents();
  });

  $("#material-create")?.addEventListener("click", () => {
    state.editingMaterialId = "";
    renderEditor();
    bindDynamicEvents();
  });

  $("#supplier-create")?.addEventListener("click", () => {
    state.editingSupplierId = "";
    renderEditor();
    bindDynamicEvents();
  });

  $("#purchase-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = formToObject(event.currentTarget);
    const material = getMaterial(values.materialId);
    const quantity = Number(values.quantity);
    const unitPrice = Number(values.unitPrice);
    const request = {
      id: values.id,
      requestDate: values.requestDate,
      department: values.department,
      requestedBy: values.requestedBy,
      supplierId: values.supplierId,
      status: values.status,
      priority: values.priority,
      reason: values.reason,
      totalAmount: quantity * unitPrice,
      items: [
        {
          materialId: material.id,
          materialName: material.name,
          quantity,
          unit: material.unit,
          unitPrice,
          amount: quantity * unitPrice
        }
      ]
    };
    upsertById(data.purchaseRequests, request);
    state.selectedPurchaseId = request.id;
    state.editingPurchaseId = request.id;
    recalcDashboard();
    persistData();
    renderAll();
  });

  $("#purchase-delete")?.addEventListener("click", () => {
    data.purchaseRequests = data.purchaseRequests.filter((item) => item.id !== state.editingPurchaseId);
    state.editingPurchaseId = data.purchaseRequests[0]?.id || "";
    state.selectedPurchaseId = state.editingPurchaseId;
    recalcDashboard();
    persistData();
    renderAll();
  });

  $("#material-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = formToObject(event.currentTarget);
    const material = {
      id: values.id,
      name: values.name,
      category: values.category,
      specification: values.specification,
      unit: values.unit,
      origin: values.origin,
      defaultSupplierId: values.defaultSupplierId,
      lastPurchasePrice: Number(values.lastPurchasePrice),
      safetyStock: Number(values.safetyStock),
      currentStock: Number(values.currentStock)
    };
    upsertById(data.materials, material);
    state.editingMaterialId = material.id;
    recalcDashboard();
    persistData();
    renderAll();
  });

  $("#supplier-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = formToObject(event.currentTarget);
    const supplier = {
      id: values.id,
      name: values.name,
      contactName: values.contactName,
      contactPhone: values.contactPhone,
      province: values.province,
      city: values.city,
      address: values.address,
      licenseNo: values.licenseNo,
      rating: values.rating,
      mainMaterials: []
    };
    upsertById(data.suppliers, supplier);
    state.editingSupplierId = supplier.id;
    persistData();
    renderAll();
  });

  $("#sync-save-folder")?.addEventListener("click", async () => {
    try {
      await saveFilesWithPicker();
    } catch (error) {
      state.syncMessage = error.message || "写入失败，请改用下载导出。";
    }
    renderEditor();
    bindDynamicEvents();
  });

  $("#sync-download-files")?.addEventListener("click", () => {
    downloadAllFiles();
    renderEditor();
    bindDynamicEvents();
  });
}

function renderAll() {
  refreshData();
  recalcDashboard();
  persistData();
  renderDashboard();
  renderPurchaseView();
  renderReceivingView();
  renderInventoryView();
  renderTraceView();
  renderEditor();
  setView(state.currentView);
  bindDynamicEvents();
}

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

$("#focus-pending").addEventListener("click", () => {
  state.purchaseFilter = "pending_approval";
  state.selectedPurchaseId = data.purchaseRequests.find((item) => item.status === "pending_approval")?.id || data.purchaseRequests[0]?.id;
  renderAll();
  setView("purchase");
});

$("#open-latest").addEventListener("click", () => {
  state.selectedReceivingId = data.receivingRecords[0]?.id || "";
  renderAll();
  setView("receiving");
});

$("#open-editor").addEventListener("click", () => {
  state.editorOpen = true;
  renderEditor();
  bindDynamicEvents();
});

$("#close-editor").addEventListener("click", () => {
  state.editorOpen = false;
  renderEditor();
});

$("#editor-backdrop").addEventListener("click", () => {
  state.editorOpen = false;
  renderEditor();
});

recalcDashboard();
persistData();
renderAll();
