import { Enquiry, ENQUIRY_STATUSES } from "../models/Enquiry.js";
import { Product } from "../models/Product.js";
import { Message } from "../models/Message.js";

const DAY = 24 * 60 * 60 * 1000;

export async function overview(req, res) {
  const days = Math.min(365, Math.max(7, Number(req.query.days) || 30));
  const now = new Date();
  const since = new Date(now.getTime() - days * DAY);
  const prevSince = new Date(since.getTime() - days * DAY);

  const [
    totalEnquiries,
    periodEnquiries,
    prevPeriodEnquiries,
    converted,
    totalProducts,
    activeProducts,
    unreadMessages,
    byStatus,
    byType,
    daily,
    topProducts,
    recent,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ createdAt: { $gte: since } }),
    Enquiry.countDocuments({ createdAt: { $gte: prevSince, $lt: since } }),
    Enquiry.countDocuments({ status: "converted" }),
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Message.countDocuments({ isRead: false, isArchived: false }),
    Enquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Enquiry.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
    Enquiry.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
    ]),
    Enquiry.aggregate([
      { $match: { productName: { $nin: ["", null] } } },
      { $group: { _id: "$productName", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Enquiry.find().sort({ createdAt: -1 }).limit(6),
  ]);

  // Fill every day in the window so the chart has no gaps.
  const dailyMap = Object.fromEntries(daily.map((d) => [d._id, d.count]));
  const timeline = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = new Date(now.getTime() - i * DAY).toISOString().slice(0, 10);
    timeline.push({ date: key, count: dailyMap[key] || 0 });
  }

  const statusMap = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
  const change =
    prevPeriodEnquiries === 0
      ? periodEnquiries > 0 ? 100 : 0
      : Math.round(((periodEnquiries - prevPeriodEnquiries) / prevPeriodEnquiries) * 100);

  res.json({
    kpis: {
      totalEnquiries,
      periodEnquiries,
      periodChange: change,
      conversionRate: totalEnquiries ? Math.round((converted / totalEnquiries) * 1000) / 10 : 0,
      newEnquiries: statusMap.new || 0,
      totalProducts,
      activeProducts,
      unreadMessages,
    },
    byStatus: ENQUIRY_STATUSES.map((s) => ({ status: s, count: statusMap[s] || 0 })),
    byType: byType.map((t) => ({ type: t._id, count: t.count })),
    timeline,
    topProducts: topProducts.map((p) => ({ name: p._id, count: p.count })),
    recent,
  });
}
