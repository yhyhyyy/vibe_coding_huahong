window.HUAHONG_DATA = {
  users: [
    { id: "U001", name: "陈晓岚", role: "采购员", department: "采购部", phone: "13800001001", email: "chen.xiaolan@huahong.example" },
    { id: "U002", name: "赵国良", role: "采购主管", department: "采购部", phone: "13800001002", email: "zhao.guoliang@huahong.example" },
    { id: "U003", name: "林书怡", role: "质检员", department: "质量部", phone: "13800001003", email: "lin.shuyi@huahong.example" },
    { id: "U004", name: "孙建安", role: "仓库管理员", department: "仓储部", phone: "13800001004", email: "sun.jianan@huahong.example" },
    { id: "U005", name: "周明慧", role: "生产主管", department: "生产部", phone: "13800001005", email: "zhou.minghui@huahong.example" },
    { id: "U006", name: "何启文", role: "总经理", department: "管理层", phone: "13800001006", email: "he.qiwen@huahong.example" }
  ],
  suppliers: [
    { id: "S001", name: "亳州本草药业有限公司", contactName: "王建中", contactPhone: "13688880001", province: "安徽省", city: "亳州市", address: "谯城区药都大道88号", licenseNo: "AH-SUP-2024-001", rating: "A", mainMaterials: ["黄芪", "党参", "当归"] },
    { id: "S002", name: "岷县陇源中药材合作社", contactName: "马德福", contactPhone: "13688880002", province: "甘肃省", city: "定西市", address: "岷县工业园区6号", licenseNo: "GS-SUP-2024-014", rating: "A", mainMaterials: ["当归", "党参", "黄芩"] },
    { id: "S003", name: "安国仁和饮片供应中心", contactName: "刘雪梅", contactPhone: "13688880003", province: "河北省", city: "保定市", address: "安国市药材市场B区12号", licenseNo: "HB-SUP-2024-021", rating: "B", mainMaterials: ["茯苓", "甘草", "白术"] },
    { id: "S004", name: "云南云草生态农业有限公司", contactName: "段春梅", contactPhone: "13688880004", province: "云南省", city: "昆明市", address: "呈贡区春融街189号", licenseNo: "YN-SUP-2024-009", rating: "A", mainMaterials: ["三七", "茯苓", "白术"] }
  ],
  materials: [
    { id: "M001", name: "黄芪", category: "根茎类", specification: "统货", unit: "kg", origin: "甘肃", defaultSupplierId: "S001", lastPurchasePrice: 36.5, safetyStock: 300, currentStock: 420 },
    { id: "M002", name: "当归", category: "根茎类", specification: "片选", unit: "kg", origin: "甘肃", defaultSupplierId: "S002", lastPurchasePrice: 48, safetyStock: 180, currentStock: 110 },
    { id: "M003", name: "党参", category: "根茎类", specification: "中条", unit: "kg", origin: "甘肃", defaultSupplierId: "S002", lastPurchasePrice: 62, safetyStock: 220, currentStock: 260 },
    { id: "M004", name: "茯苓", category: "菌核类", specification: "丁", unit: "kg", origin: "云南", defaultSupplierId: "S004", lastPurchasePrice: 28.5, safetyStock: 200, currentStock: 95 },
    { id: "M005", name: "甘草", category: "根类", specification: "切片", unit: "kg", origin: "内蒙古", defaultSupplierId: "S003", lastPurchasePrice: 24, safetyStock: 260, currentStock: 310 },
    { id: "M006", name: "白术", category: "根茎类", specification: "个", unit: "kg", origin: "浙江", defaultSupplierId: "S003", lastPurchasePrice: 34, safetyStock: 150, currentStock: 80 },
    { id: "M007", name: "黄芩", category: "根类", specification: "片", unit: "kg", origin: "山西", defaultSupplierId: "S002", lastPurchasePrice: 31.5, safetyStock: 180, currentStock: 200 },
    { id: "M008", name: "三七", category: "根类", specification: "20头", unit: "kg", origin: "云南", defaultSupplierId: "S004", lastPurchasePrice: 122, safetyStock: 90, currentStock: 45 }
  ],
  purchaseRequests: [
    { id: "PR20260317001", requestDate: "2026-03-12", department: "生产部", requestedBy: "U005", supplierId: "S002", status: "approved", priority: "high", reason: "当归库存低于安全库存，需补充下一批生产用料。", totalAmount: 11520, items: [{ materialId: "M002", materialName: "当归", quantity: 240, unit: "kg", unitPrice: 48, amount: 11520 }] },
    { id: "PR20260317002", requestDate: "2026-03-13", department: "生产部", requestedBy: "U005", supplierId: "S004", status: "receiving", priority: "medium", reason: "茯苓和三七备货不足，需补足本周订单生产需求。", totalAmount: 17460, items: [{ materialId: "M004", materialName: "茯苓", quantity: 300, unit: "kg", unitPrice: 28.2, amount: 8460 }, { materialId: "M008", materialName: "三七", quantity: 74, unit: "kg", unitPrice: 121.62, amount: 9000 }] },
    { id: "PR20260317003", requestDate: "2026-03-15", department: "生产部", requestedBy: "U005", supplierId: "S003", status: "pending_approval", priority: "medium", reason: "白术库存不足，需补充月度需求。", totalAmount: 6800, items: [{ materialId: "M006", materialName: "白术", quantity: 200, unit: "kg", unitPrice: 34, amount: 6800 }] },
    { id: "PR20260317004", requestDate: "2026-03-16", department: "生产部", requestedBy: "U005", supplierId: "S001", status: "draft", priority: "low", reason: "黄芪常规月度备货申请，等待采购员补充报价。", totalAmount: 5475, items: [{ materialId: "M001", materialName: "黄芪", quantity: 150, unit: "kg", unitPrice: 36.5, amount: 5475 }] }
  ],
  receivingRecords: [
    { id: "RR20260316001", purchaseRequestId: "PR20260317001", arrivalDate: "2026-03-16", supplierId: "S002", warehouse: "原药材仓", status: "passed", inspectorId: "U003", receivedBy: "U004", batchNo: "DG20260316A", temperature: "20C", items: [{ materialId: "M002", materialName: "当归", orderedQty: 240, receivedQty: 238, qualifiedQty: 236, rejectedQty: 2, unit: "kg", inspectionResult: "色泽正常，水分合格，杂质轻微超出2kg已剔除。" }] },
    { id: "RR20260317001", purchaseRequestId: "PR20260317002", arrivalDate: "2026-03-17", supplierId: "S004", warehouse: "原药材仓", status: "pending_inspection", inspectorId: "U003", receivedBy: "U004", batchNo: "FLSQ20260317B", temperature: "19C", items: [{ materialId: "M004", materialName: "茯苓", orderedQty: 300, receivedQty: 300, qualifiedQty: 0, rejectedQty: 0, unit: "kg", inspectionResult: "" }, { materialId: "M008", materialName: "三七", orderedQty: 74, receivedQty: 74, qualifiedQty: 0, rejectedQty: 0, unit: "kg", inspectionResult: "" }] }
  ],
  inventoryTransactions: [
    { id: "IT20260316001", type: "inbound", relatedRecordId: "RR20260316001", warehouse: "原药材仓", operatorId: "U004", transactionDate: "2026-03-16", status: "completed", items: [{ materialId: "M002", materialName: "当归", quantity: 236, unit: "kg", batchNo: "DG20260316A", locationCode: "A-01-03" }] },
    { id: "IT20260317002", type: "inbound", relatedRecordId: "RR20260317001", warehouse: "原药材仓", operatorId: "U004", transactionDate: "2026-03-17", status: "waiting_quality_release", items: [{ materialId: "M004", materialName: "茯苓", quantity: 300, unit: "kg", batchNo: "FLSQ20260317B", locationCode: "B-02-01" }, { materialId: "M008", materialName: "三七", quantity: 74, unit: "kg", batchNo: "FLSQ20260317B", locationCode: "B-03-02" }] }
  ],
  approvalTasks: [
    { id: "AT20260312001", businessType: "purchase_request", businessId: "PR20260317001", currentStep: "总经理审批", status: "approved", createdAt: "2026-03-12 10:20:00", updatedAt: "2026-03-12 15:10:00", timeline: [{ step: "采购主管审批", assigneeId: "U002", action: "approved", comment: "价格合理，同意采购。", actionTime: "2026-03-12 11:00:00" }, { step: "总经理审批", assigneeId: "U006", action: "approved", comment: "同意，按标准流程执行。", actionTime: "2026-03-12 15:10:00" }] },
    { id: "AT20260313001", businessType: "purchase_request", businessId: "PR20260317002", currentStep: "到货验收", status: "in_progress", createdAt: "2026-03-13 09:15:00", updatedAt: "2026-03-17 09:30:00", timeline: [{ step: "采购主管审批", assigneeId: "U002", action: "approved", comment: "数量与计划一致。", actionTime: "2026-03-13 10:00:00" }, { step: "总经理审批", assigneeId: "U006", action: "approved", comment: "同意采购，注意三七单价控制。", actionTime: "2026-03-13 14:20:00" }, { step: "仓库收货", assigneeId: "U004", action: "received", comment: "货物已到仓，等待质检。", actionTime: "2026-03-17 09:30:00" }] },
    { id: "AT20260315001", businessType: "purchase_request", businessId: "PR20260317003", currentStep: "采购主管审批", status: "pending", createdAt: "2026-03-15 16:40:00", updatedAt: "2026-03-15 16:40:00", timeline: [] }
  ],
  dashboardSummary: {
    date: "2026-03-17",
    todoCounts: { pendingApproval: 1, pendingInspection: 1, waitingInbound: 1, lowStockMaterials: 4 },
    lowStockMaterials: [
      { materialId: "M002", materialName: "当归", currentStock: 110, safetyStock: 180 },
      { materialId: "M004", materialName: "茯苓", currentStock: 95, safetyStock: 200 },
      { materialId: "M006", materialName: "白术", currentStock: 80, safetyStock: 150 },
      { materialId: "M008", materialName: "三七", currentStock: 45, safetyStock: 90 }
    ],
    recentActivities: [
      "PR20260317003 已提交，等待采购主管审批。",
      "RR20260317001 到货完成，等待质检。",
      "IT20260316001 已完成入库，批次 DG20260316A。"
    ]
  }
};
