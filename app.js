const data = window.HUAHONG_DATA;

const state = {
  currentView: "dashboard",
  purchaseFilter: "all",
  selectedPurchaseId: "PR20260317003",
  selectedReceivingId: "RR20260317001",
  selectedInventoryId: "IT20260317002",
  selectedBatchNo: "FLSQ20260317B"
};

const viewMeta = {
  dashboard: {
    title: "首页总览",
    subtitle: "查看待办、低库存预警和最近业务流转，快速定位最耗时的流程环节。"
  },
  purchase: {
    title: "采购申请",
    subtitle: "采购单自动带出供应商、物料和金额，让申请、审批、跟进集中在一个页面完成。"
  },
  receiving: {
    title: "到货验收",
    subtitle: "仓库收货和质检联动展示，待检、合格、不合格一眼可见，减少微信群来回确认。"
  },
  inventory: {
    title: "仓库入库",
    subtitle: "按批次查看入库状态和库位，避免人工翻表找记录。"
  },
  trace: {
    title: "批次追溯",
    subtitle: "从批次号反查采购、验收、入库位置和责任人，支持合规留痕与复盘。"
  }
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

function formatCurrency(value) {
  return `¥${Number(value).toLocaleString("zh-CN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function getUser(id) {
  return data.users.find((item) => item.id === id);
}

function getSupplier(id) {
  return data.suppliers.find((item) => item.id === id);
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
        <div class="section-heading">
          <h3 class="section-title">低库存预警</h3>
          <span class="muted">${summary.date}</span>
        </div>
        <table class="material-table">
          <thead><tr><th>药材</th><th>当前库存</th><th>安全库存</th><th>建议动作</th></tr></thead>
          <tbody>
            ${summary.lowStockMaterials
              .map(
                (item) => `
                  <tr>
                    <td>${item.materialName}</td>
                    <td>${item.currentStock} kg</td>
                    <td>${item.safetyStock} kg</td>
                    <td><span class="pill pending">需补货</span></td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </article>
      <article class="panel">
        <div class="section-heading">
          <h3 class="section-title">最近动态</h3>
          <span class="muted">自动汇总</span>
        </div>
        <div class="activity-list">
          ${summary.recentActivities
            .map(
              (activity, index) => `
                <div class="activity-item">
                  <strong>动态 ${index + 1}</strong>
                  <span>${activity}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </article>
    </div>
  `;
}

function getFilteredRequests() {
  if (state.purchaseFilter === "all") return data.purchaseRequests;
  return data.purchaseRequests.filter((item) => item.status === state.purchaseFilter);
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
        <div class="meta-line"><span>申请人 ${requester.name}</span><span>${request.department}</span><span>${request.requestDate}</span></div>
      </div>
      ${getStatusBadge(request.status)}
    </div>
    <div class="detail-grid">
      <div class="detail-stat"><span>供应商</span><strong>${supplier.name}</strong></div>
      <div class="detail-stat"><span>联系人</span><strong>${supplier.contactName} / ${supplier.contactPhone}</strong></div>
      <div class="detail-stat"><span>申请金额</span><strong>${formatCurrency(request.totalAmount)}</strong></div>
      <div class="detail-stat"><span>当前环节</span><strong>${approval ? approval.currentStep : "等待提交"}</strong></div>
    </div>
    <div class="section-heading"><h3 class="section-title">申请明细</h3><span class="muted">${request.items.length} 项物料</span></div>
    <table class="data-table">
      <thead><tr><th>药材</th><th>数量</th><th>单价</th><th>金额</th></tr></thead>
      <tbody>
        ${request.items
          .map(
            (item) => `
              <tr>
                <td>${item.materialName}</td>
                <td>${item.quantity} ${item.unit}</td>
                <td>${formatCurrency(item.unitPrice)}</td>
                <td>${formatCurrency(item.amount)}</td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
    <div class="section-heading"><h3 class="section-title">流程进度</h3><span class="muted">${approval ? approval.status : "draft"}</span></div>
    <div class="timeline">
      ${
        approval && approval.timeline.length
          ? approval.timeline
              .map((item) => {
                const assignee = getUser(item.assigneeId);
                return `
                  <div class="timeline-item">
                    <strong>${item.step}</strong>
                    <div class="meta-line"><span>${assignee.name}</span><span>${item.actionTime}</span></div>
                    <p class="muted">${item.comment}</p>
                  </div>
                `;
              })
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
        <div class="section-heading"><h3 class="section-title">采购申请列表</h3><span class="muted">${data.purchaseRequests.length} 笔单据</span></div>
        <div class="filters">
          ${[
            ["all", "全部"],
            ["pending_approval", "待审批"],
            ["receiving", "验收中"],
            ["approved", "已批准"],
            ["draft", "草稿"]
          ]
            .map(([key, label]) => `<button class="chip-btn ${state.purchaseFilter === key ? "active" : ""}" data-filter="${key}">${label}</button>`)
            .join("")}
        </div>
        <div class="list-stack">
          ${
            requests.length
              ? requests
                  .map((request) => {
                    const supplier = getSupplier(request.supplierId);
                    return `
                      <button class="request-card ${state.selectedPurchaseId === request.id ? "active" : ""}" data-request-id="${request.id}">
                        <div class="request-top">
                          <div>
                            <h3>${request.id}</h3>
                            <div class="meta-line"><span>${request.requestDate}</span><span>${supplier.name}</span></div>
                          </div>
                          ${getStatusBadge(request.status)}
                        </div>
                        <p class="muted">${request.reason}</p>
                        <div class="meta-line"><span>${request.items.map((item) => item.materialName).join(" / ")}</span><span>金额 ${formatCurrency(request.totalAmount)}</span></div>
                      </button>
                    `;
                  })
                  .join("")
              : `<div class="empty-state">当前筛选条件下没有单据</div>`
          }
        </div>
      </article>
      <article class="detail-card">${selected ? renderPurchaseDetail(selected) : `<div class="empty-state">请选择一张采购单查看详情</div>`}</article>
    </div>
  `;
}

function renderReceivingDetail(record) {
  const supplier = getSupplier(record.supplierId);
  const inspector = getUser(record.inspectorId);
  const receiver = getUser(record.receivedBy);
  return `
    <div class="detail-top">
      <div>
        <h3>${record.id}</h3>
        <div class="meta-line"><span>批次 ${record.batchNo}</span><span>${record.arrivalDate}</span></div>
      </div>
      ${getStatusBadge(record.status)}
    </div>
    <div class="detail-grid">
      <div class="detail-stat"><span>供应商</span><strong>${supplier.name}</strong></div>
      <div class="detail-stat"><span>收货仓库</span><strong>${record.warehouse}</strong></div>
      <div class="detail-stat"><span>收货人</span><strong>${receiver.name}</strong></div>
      <div class="detail-stat"><span>质检人</span><strong>${inspector.name}</strong></div>
    </div>
    <table class="data-table">
      <thead><tr><th>药材</th><th>到货数量</th><th>合格数量</th><th>不合格数量</th><th>备注</th></tr></thead>
      <tbody>
        ${record.items
          .map(
            (item) => `
              <tr>
                <td>${item.materialName}</td>
                <td>${item.receivedQty} ${item.unit}</td>
                <td>${item.qualifiedQty} ${item.unit}</td>
                <td>${item.rejectedQty} ${item.unit}</td>
                <td>${item.inspectionResult || "待质检填写"}</td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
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
            .map((record) => {
              const supplier = getSupplier(record.supplierId);
              return `
                <button class="request-card ${state.selectedReceivingId === record.id ? "active" : ""}" data-receiving-id="${record.id}">
                  <div class="request-top">
                    <div>
                      <h3>${record.id}</h3>
                      <div class="meta-line"><span>${record.arrivalDate}</span><span>${supplier.name}</span></div>
                    </div>
                    ${getStatusBadge(record.status)}
                  </div>
                  <div class="meta-line"><span>批次 ${record.batchNo}</span><span>${record.items.map((item) => item.materialName).join(" / ")}</span></div>
                </button>
              `;
            })
            .join("")}
        </div>
      </article>
      <article class="detail-card">${selected ? renderReceivingDetail(selected) : `<div class="empty-state">请选择到货记录</div>`}</article>
    </div>
  `;
}

function renderInventoryDetail(record) {
  const operator = getUser(record.operatorId);
  return `
    <div class="detail-top">
      <div>
        <h3>${record.id}</h3>
        <div class="meta-line"><span>${record.transactionDate}</span><span>${record.warehouse}</span><span>操作人 ${operator.name}</span></div>
      </div>
      ${getStatusBadge(record.status)}
    </div>
    <table class="data-table">
      <thead><tr><th>药材</th><th>数量</th><th>批次号</th><th>库位</th></tr></thead>
      <tbody>
        ${record.items
          .map(
            (item) => `
              <tr>
                <td>${item.materialName}</td>
                <td>${item.quantity} ${item.unit}</td>
                <td>${item.batchNo}</td>
                <td>${item.locationCode}</td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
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
            .map(
              (record) => `
                <button class="request-card ${state.selectedInventoryId === record.id ? "active" : ""}" data-inventory-id="${record.id}">
                  <div class="request-top">
                    <div>
                      <h3>${record.id}</h3>
                      <div class="meta-line"><span>${record.transactionDate}</span><span>${record.warehouse}</span></div>
                    </div>
                    ${getStatusBadge(record.status)}
                  </div>
                  <div class="meta-line"><span>${record.items.map((item) => item.materialName).join(" / ")}</span><span>${record.items.map((item) => item.locationCode).join(" / ")}</span></div>
                </button>
              `
            )
            .join("")}
        </div>
      </article>
      <article class="detail-card">${selected ? renderInventoryDetail(selected) : `<div class="empty-state">请选择入库记录</div>`}</article>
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
    <div class="section-heading">
      <h3 class="section-title">批次追溯查询</h3>
      <div class="filters">
        ${getBatchOptions()
          .map((batch) => `<button class="chip-btn ${state.selectedBatchNo === batch ? "active" : ""}" data-batch-no="${batch}">${batch}</button>`)
          .join("")}
      </div>
    </div>
    <div class="trace-grid">
      <article class="trace-card">
        <div class="section-heading"><h3 class="section-title">采购来源</h3>${purchase ? getStatusBadge(purchase.status) : ""}</div>
        ${purchase ? `<h4>${purchase.id}</h4><p class="muted">${purchase.reason}</p><div class="meta-line"><span>供应商 ${supplier.name}</span><span>日期 ${purchase.requestDate}</span></div><div class="trace-highlight">申请金额 ${formatCurrency(purchase.totalAmount)}</div>` : `<div class="empty-state">未找到采购记录</div>`}
      </article>
      <article class="trace-card">
        <div class="section-heading"><h3 class="section-title">到货与质检</h3>${receiving ? getStatusBadge(receiving.status) : ""}</div>
        ${receiving ? `<h4>${receiving.id}</h4><div class="meta-line"><span>批次 ${receiving.batchNo}</span><span>到货 ${receiving.arrivalDate}</span></div><p class="muted">${receiving.items.map((item) => `${item.materialName} ${item.receivedQty}${item.unit}`).join(" / ")}</p>` : `<div class="empty-state">未找到验收记录</div>`}
      </article>
      <article class="trace-card">
        <div class="section-heading"><h3 class="section-title">库存位置</h3>${inventory ? getStatusBadge(inventory.status) : ""}</div>
        ${inventory ? `<h4>${inventory.id}</h4><div class="meta-line"><span>${inventory.warehouse}</span><span>${inventory.transactionDate}</span></div><p class="muted">${inventory.items.filter((item) => item.batchNo === state.selectedBatchNo).map((item) => `${item.materialName} -> ${item.locationCode}`).join(" / ")}</p>` : `<div class="empty-state">未找到库存记录</div>`}
      </article>
      <article class="trace-card">
        <div class="section-heading"><h3 class="section-title">流程价值</h3></div>
        <p class="muted">这个页面适合演示给管理层看：同一个批次不需要翻 Excel、找纸质单据或问多个部门，系统直接展示采购来源、到货记录、质检状态和仓库位置。</p>
        <div class="trace-highlight">这就是“减少填写 + 缩短流程”的可视化结果。</div>
      </article>
    </div>
  `;
}

function setView(view) {
  state.currentView = view;
  document.querySelectorAll(".view").forEach((node) => node.classList.toggle("active", node.id === `${view}-view`));
  document.querySelectorAll(".nav-link").forEach((node) => node.classList.toggle("active", node.dataset.view === view));
  $("#page-title").textContent = viewMeta[view].title;
  $("#page-subtitle").textContent = viewMeta[view].subtitle;
}

function bindDynamicEvents() {
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.onclick = () => {
      state.purchaseFilter = button.dataset.filter;
      const filtered = getFilteredRequests();
      if (!filtered.some((item) => item.id === state.selectedPurchaseId) && filtered[0]) state.selectedPurchaseId = filtered[0].id;
      renderPurchaseView();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-request-id]").forEach((button) => {
    button.onclick = () => {
      state.selectedPurchaseId = button.dataset.requestId;
      renderPurchaseView();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-receiving-id]").forEach((button) => {
    button.onclick = () => {
      state.selectedReceivingId = button.dataset.receivingId;
      renderReceivingView();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-inventory-id]").forEach((button) => {
    button.onclick = () => {
      state.selectedInventoryId = button.dataset.inventoryId;
      renderInventoryView();
      bindDynamicEvents();
    };
  });

  document.querySelectorAll("[data-batch-no]").forEach((button) => {
    button.onclick = () => {
      state.selectedBatchNo = button.dataset.batchNo;
      renderTraceView();
      bindDynamicEvents();
    };
  });
}

function render() {
  renderDashboard();
  renderPurchaseView();
  renderReceivingView();
  renderInventoryView();
  renderTraceView();
  setView(state.currentView);
  bindDynamicEvents();
}

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

$("#focus-pending").addEventListener("click", () => {
  state.purchaseFilter = "pending_approval";
  state.selectedPurchaseId = "PR20260317003";
  renderPurchaseView();
  setView("purchase");
});

$("#open-latest").addEventListener("click", () => {
  state.selectedReceivingId = "RR20260317001";
  renderReceivingView();
  setView("receiving");
});

render();
