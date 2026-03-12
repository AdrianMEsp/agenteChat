import { prisma } from './client';

export async function saveLead(lead: any) {
  return prisma.lead.create({ data: lead });
}

export async function getStaleLeads({ olderThanHours, status }: { olderThanHours: number, status: string }) {
  const cutoff = new Date(Date.now() - olderThanHours * 3600 * 1000);
  return prisma.lead.findMany({
    where: { createdAt: { lt: cutoff }, status }
  });
}
