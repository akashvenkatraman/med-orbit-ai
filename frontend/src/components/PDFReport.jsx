import { jsPDF } from 'jspdf'

export default function PDFReport({ result }) {
  const generatePDF = async () => {
    if (!result) return
    const doc = new jsPDF({ unit: 'mm', format: 'a4' })

    // Build the Clinical Serenity themed report
    doc.setFillColor(247, 245, 242) // --canvas
    doc.rect(0, 0, 210, 297, 'F')

    // Header Accent (Teal)
    doc.setFillColor(42, 126, 140) // --teal-primary
    doc.rect(0, 0, 210, 2, 'F')

    doc.setTextColor(28, 43, 48) // --ink
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.text('CLINICAL DIAGNOSTIC SUMMARY', 20, 25)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(143, 163, 168) // --ink-soft
    doc.text('PROFESSIONAL ASSISTANT // RETINAL ANALYSIS PROTOCOL', 20, 32)
    doc.text(`CONSULTATION TIMESTAMP: ${new Date().toLocaleString().toUpperCase()}`, 20, 37)

    // Subject info box
    doc.setFillColor(240, 237, 232) // --surface-soft
    doc.roundedRect(15, 48, 180, 40, 4, 4, 'F')
    doc.setDrawColor(42, 126, 140, 0.12) // --border
    doc.roundedRect(15, 48, 180, 40, 4, 4, 'S')

    doc.setTextColor(42, 126, 140) // --teal-primary
    doc.setFontSize(8)
    doc.text('PATIENT IDENTIFIERS', 22, 57)

    doc.setTextColor(28, 43, 48)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(result.patient_name?.toUpperCase() || 'ANONYMOUS SUBJECT', 22, 68)

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(74, 94, 99) // --ink-mid
    doc.text(`AGE: ${result.age || '—'}`, 22, 78)
    doc.text(`PROTOCOL: ${(result.mode || 'standard').replace('_', ' ').toUpperCase()}`, 80, 78)
    doc.text(`REF ID: ${(result.patient_id || 'N/A').toString().slice(0, 12).toUpperCase()}`, 140, 78)

    // Results Station
    const rowY = 100
    doc.setFillColor(255, 255, 255) // --surface
    doc.roundedRect(15, rowY, 180, 60, 4, 4, 'F')
    doc.setDrawColor(42, 126, 140, 0.12)
    doc.roundedRect(15, rowY, 180, 60, 4, 4, 'S')

    doc.setTextColor(42, 126, 140)
    doc.setFontSize(8)
    doc.text('DIAGNOSTIC OUTCOME', 22, rowY + 10)

    const isRefer = result.triage === 'Refer to Specialist'
    const color = isRefer ? [201, 123, 56] : [107, 143, 113] // --amber-warm : --sage
    doc.setTextColor(color[0], color[1], color[2])
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.text(isRefer ? 'REFERRAL RECOMMENDED' : 'CLINICALLY STABLE', 22, rowY + 28)

    doc.setFontSize(11)
    doc.setTextColor(28, 43, 48)
    doc.setFont('helvetica', 'normal')
    doc.text(`SEVERITY INDEX: ${result.severity?.toUpperCase() || 'N/A'}`, 22, rowY + 42)
    doc.text(`CONFIDENCE COEFFICIENT: ${Math.round(result.probability || 0)}%`, 22, rowY + 50)

    // Heatmap Transmission
    if (result.heatmap_b64) {
      try {
        const imgData = result.heatmap_b64.replace(/^data:image\/\w+;base64,/, '')
        doc.addImage(imgData, 'PNG', 15, 175, 90, 90)
        doc.setTextColor(42, 126, 140)
        doc.setFontSize(8)
        doc.text('NEURAL PROJECTION MAPPING', 15, 172)
      } catch (_) {}
    }

    // Secondary Data
    doc.setFillColor(240, 237, 232)
    doc.roundedRect(110, 175, 85, 90, 4, 4, 'F')
    doc.setDrawColor(42, 126, 140, 0.12)
    doc.roundedRect(110, 175, 85, 90, 4, 4, 'S')
    doc.setTextColor(42, 126, 140)
    doc.setFontSize(8)
    doc.text('PROTOCOL ANALYSIS', 115, 185)

    doc.setTextColor(28, 43, 48)
    doc.setFontSize(10)
    doc.text('STANDARD (ST-50):', 115, 200)
    const stdTriage = (result.class ?? 0) >= 2 ? 'REFER' : 'STABLE'
    const stdColor = stdTriage === 'REFER' ? [201, 123, 56] : [107, 143, 113]
    doc.setTextColor(stdColor[0], stdColor[1], stdColor[2])
    doc.setFont('helvetica', 'bold')
    doc.text(stdTriage, 115, 210)

    doc.setTextColor(28, 43, 48)
    doc.setFont('helvetica', 'normal')
    doc.text('HIGH SENSITIVITY (HS-70):', 115, 225)
    const hsTriage = (result.class ?? 0) >= 1 ? 'REFER' : 'STABLE'
    const hsColor = hsTriage === 'REFER' ? [201, 123, 56] : [107, 143, 113]
    doc.setTextColor(hsColor[0], hsColor[1], hsColor[2])
    doc.setFont('helvetica', 'bold')
    doc.text(hsTriage, 115, 235)

    // Footer Schematic
    doc.setTextColor(143, 163, 168)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.text('NOTICE: ARCHIVE LOG FOR CLINICAL REVIEW. NOT A FINAL DIAGNOSIS.', 15, 285)
    doc.text('CLINICAL ASSISTANT VERSION 4.2.0', 160, 285)

    doc.save(`DIAGNOSTIC_${result.patient_name?.replace(/\s+/g, '_') || 'SUBJECT'}_${Date.now()}.pdf`)
  }

  return (
    <button
      onClick={generatePDF}
      className="bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[var(--teal-primary)]/40 px-8 py-4 rounded-xl font-display font-black text-[var(--ink-soft)] hover:text-[var(--ink)] text-[10px] tracking-[0.3em] transition-all hover:shadow-sm uppercase"
    >
      📄 Print Consultation
    </button>
  )
}
