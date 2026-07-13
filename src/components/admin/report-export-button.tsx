"use client";

import { Download } from "lucide-react";

export function ReportExportButton({rows}:{rows:Array<[string,string|number]>}){function download(){const csv=[["Metric","Value"],...rows].map((row)=>row.map((cell)=>`"${String(cell).replaceAll('"','""')}"`).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const anchor=document.createElement("a");anchor.href=url;anchor.download=`musema-report-${new Date().toISOString().slice(0,10)}.csv`;anchor.click();URL.revokeObjectURL(url)}return <button type="button" onClick={download} className="btn btn-secondary"><Download size={17}/>Export report</button>}
