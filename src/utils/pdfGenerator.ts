import { jsPDF } from "jspdf";
import { EstimationResult } from "../types";

export function generateEstimationPDF(result: EstimationResult) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const leftMargin = 20;
  const rightMargin = 20;
  const contentWidth = pageWidth - leftMargin - rightMargin; // 210 - 40 = 170mm

  let currentY = 20;

  // Helper: check page bounds and add dynamic page breaks
  function checkPageOverlap(neededHeight: number) {
    if (currentY + neededHeight > pageHeight - 20) {
      doc.addPage();
      currentY = 20;
      drawFooter();
      return true;
    }
    return false;
  }

  // Footer utility
  function drawFooter() {
    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Footer rule
      doc.setDrawColor(226, 232, 240); // #E2E8F0
      doc.setLineWidth(0.3);
      doc.line(leftMargin, pageHeight - 15, pageWidth - rightMargin, pageHeight - 15);

      // Subtle footer text
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // #94A3B8
      doc.text("Crownridge Advisory Group — Confidential Executive Briefing", leftMargin, pageHeight - 10);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - rightMargin, pageHeight - 10, { align: "right" });
    }
  }

  // Draw Header Section
  doc.setFillColor(79, 70, 229); // Crownridge primary indigo: #4F46E5
  doc.rect(leftMargin, currentY, 12, 12, "F");

  // Logo text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42); // #0F172A
  doc.text("Crownridge", leftMargin + 16, currentY + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139); // #64748B
  doc.text("ADVISORY GROUP", leftMargin + 16.5, currentY + 11);

  // Document metadata on the right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(79, 70, 229);
  doc.text("OFFICIAL ESTIMATION RECORD", pageWidth - rightMargin, currentY + 5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  const formattedDate = new Date(result.timestamp || Date.now()).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  doc.text(`Compiled on: ${formattedDate}`, pageWidth - rightMargin, currentY + 10, { align: "right" });

  currentY += 18;

  // Horizontal divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(leftMargin, currentY, pageWidth - rightMargin, currentY);

  currentY += 10;

  // Project title and details block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(result.projectName, contentWidth);
  doc.text(titleLines, leftMargin, currentY);
  currentY += (titleLines.length * 6);

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`${result.projectType}  |  ${result.location}  |  Authority: ${result.regulatoryAuthority}`, leftMargin, currentY);
  currentY += 10;

  // Project description block with page boundary check
  if (result.projectDescription) {
    const descLines = doc.splitTextToSize(`"${result.projectDescription}"`, contentWidth);
    const descHeight = (descLines.length * 4.5) + 6;
    checkPageOverlap(descHeight);
    
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105); // #475569
    doc.text(descLines, leftMargin, currentY);
    currentY += descHeight;
  }

  // Bento-box Metrics Callouts (Draw 4 rectangles for main KPIs)
  const boxWidth = (contentWidth - 9) / 4; // space out nicely
  const boxHeight = 24;

  checkPageOverlap(boxHeight + 10);

  const keyMetrics = [
    { label: "Timeline", value: result.estimatedTimeline },
    { label: "Expected Approval", value: result.expectedApprovalDate },
    { label: "Risk Score", value: `${result.riskScore}/100 [${result.riskLevel ? result.riskLevel.split(" ")[0] : "Medium"}]` },
    { label: "Complexity Score", value: `${result.complexityScore}/100` }
  ];

  keyMetrics.forEach((m, idx) => {
    const x = leftMargin + idx * (boxWidth + 3);
    
    // Draw box outline with light bg
    doc.setFillColor(250, 250, 252); // #FAFAFC
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.rect(x, currentY, boxWidth, boxHeight, "FD");

    // Print label
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, x + 4, currentY + 6);

    // Print value
    doc.setFont("helvetica", "bold");
    const valFontSize = m.value.length > 14 ? 7.5 : 9.5;
    doc.setFontSize(valFontSize);
    doc.setTextColor(15, 23, 42);
    
    const valWrapped = doc.splitTextToSize(m.value, boxWidth - 8);
    doc.text(valWrapped, x + 4, currentY + 14);
  });

  currentY += boxHeight;

  // Calibrated Case Ranges Banner
  currentY += 6;
  checkPageOverlap(16);
  doc.setFillColor(248, 250, 252); // #F8FAFC
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.rect(leftMargin, currentY, contentWidth, 14, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("REGULATORY RANGES:", leftMargin + 4, currentY + 8.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(16, 163, 74); // Emerald Green #10B981
  doc.text(`Best Case: ${result.bestCaseTimeline || "N/A"}`, leftMargin + 43, currentY + 8.5);

  doc.setTextColor(79, 70, 229); // Crownridge primary Indigo
  doc.text(`Expected: ${result.expectedCaseTimeline || result.estimatedTimeline}`, leftMargin + 85, currentY + 8.5);

  doc.setTextColor(220, 38, 38); // Worst case Rose/Red
  doc.text(`Worst Case: ${result.worstCaseTimeline || "N/A"}`, leftMargin + 130, currentY + 8.5);

  currentY += 21;

  // Part 1: Statutory Approval Phases List
  checkPageOverlap(18);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("Statutory Approval Phases & Durations", leftMargin, currentY);
  
  // Left border highlight
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(1);
  doc.line(leftMargin, currentY + 2, leftMargin + 25, currentY + 2);
  
  currentY += 8;

  result.phases.forEach((phase, idx) => {
    // Prevent overlapping of long statutory approval names with the duration on the right
    const phaseHeader = `${idx + 1}. ${phase.name}`;
    const headerWrapped = doc.splitTextToSize(phaseHeader, contentWidth - 65); // safe space for duration
    const descWrapped = doc.splitTextToSize(phase.description, contentWidth - 8);
    
    const headerHeight = headerWrapped.length * 4.5;
    const descHeight = descWrapped.length * 4.2;
    const neededHeight = headerHeight + descHeight + 11;

    checkPageOverlap(neededHeight);

    // Phase item outer container
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(241, 245, 249);
    doc.rect(leftMargin, currentY, contentWidth, neededHeight - 3, "DF");

    // Left phase header text
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(headerWrapped, leftMargin + 4, currentY + 5);

    // Right phase duration Pill (safely aligned right with no overlap)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(79, 70, 229);
    doc.text(`${phase.duration}`, pageWidth - rightMargin - 4, currentY + 5, { align: "right" });

    // Descriptions below the header block
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(descWrapped, leftMargin + 4, currentY + headerHeight + 5.5);

    currentY += neededHeight;
  });

  currentY += 4;

  // Part 2: Potential Delays List
  checkPageOverlap(18);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("Identified Potential Statutory Hurdles", leftMargin, currentY);
  
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(1);
  doc.line(leftMargin, currentY + 2, leftMargin + 25, currentY + 2);

  currentY += 8;

  result.potentialDelays.forEach((delay) => {
    const factorLines = doc.splitTextToSize(delay.factor, contentWidth - 10);
    const detailsLine = `Risk Level: ${delay.risk}  |  Additional Expected Buffer: ${delay.duration}`;
    const neededHeight = (factorLines.length * 4.5) + 11;

    checkPageOverlap(neededHeight);

    // Border row line
    doc.setDrawColor(241, 245, 249);
    doc.line(leftMargin, currentY, pageWidth - rightMargin, currentY);

    // Hazard factor title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(factorLines, leftMargin + 2, currentY + 5);

    // Details line drawn cleanly beneath (strictly preventing tag collisions)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(detailsLine, leftMargin + 2, currentY + (factorLines.length * 4.5) + 5);

    currentY += neededHeight;
  });

  currentY += 8;

  // Part 3: Executive Recommendations & Next Steps dual section
  checkPageOverlap(30);

  // Recommendations Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Statutory Recommendations", leftMargin, currentY);
  currentY += 6;

  result.recommendations.forEach((rec) => {
    const recLines = doc.splitTextToSize(`•  ${rec}`, contentWidth - 4);
    const lineSize = recLines.length * 4.5 + 2;

    checkPageOverlap(lineSize);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(recLines, leftMargin, currentY);
    currentY += lineSize;
  });

  currentY += 6;

  // Extra notes if they exist
  if (result.notes) {
    const noteHeading = "Additional Planning Scope Parameters:";
    const noteWrapped = doc.splitTextToSize(result.notes, contentWidth - 6);
    const neededNoteSize = 6 + noteWrapped.length * 4.5 + 4;

    checkPageOverlap(neededNoteSize);

    doc.setFillColor(248, 250, 252); // soft slate border
    doc.setDrawColor(226, 232, 240);
    doc.rect(leftMargin, currentY, contentWidth, neededNoteSize - 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(79, 70, 229);
    doc.text(noteHeading, leftMargin + 4, currentY + 5.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(noteWrapped, leftMargin + 4, currentY + 10.5);

    currentY += neededNoteSize + 4;
  }

  // Draw footers across all dynamic pages
  drawFooter();

  // Save pdf in browser download context
  const cleanFilename = result.projectName.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_estimation.pdf";
  doc.save(cleanFilename);
}
