import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { renderToStream } from '@react-pdf/renderer';
import { InvoicePDF } from '@/lib/pdf';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const userId = 'cme459qba0000h9lgwufwpk6y';

    // Fetch invoice with client and items
    const invoice = await prisma.invoice.findFirst({
      where: { id, userId },
      include: {
        client: true,
        items: true,
        user: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Company info from user
    const companyInfo = {
      name: invoice.user.company || invoice.user.name,
      address: invoice.user.address || '',
      phone: invoice.user.phone || '',
      email: invoice.user.email || '',
    };

    // Generate PDF stream
    const stream = await renderToStream(
      InvoicePDF({ invoice: invoice as any, companyInfo })
    );

    // Convert stream to buffer
    const chunks: any[] = [];
    
    return new Promise((resolve) => {
      stream.on('data', (chunk) => chunks.push(chunk));
      stream.on('end', () => {
        const buffer = Buffer.concat(chunks);
        
        const response = new NextResponse(buffer);
        response.headers.set('Content-Type', 'application/pdf');
        response.headers.set(
          'Content-Disposition', 
          `attachment; filename="${invoice.invoiceNumber}.pdf"`
        );
        
        resolve(response);
      });
      stream.on('error', (error) => {
        console.error('PDF generation error:', error);
        resolve(NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 }));
      });
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}