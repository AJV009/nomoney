import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';
import { Invoice } from '@/types';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  invoiceTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 10,
  },
  invoiceNumber: {
    fontSize: 14,
    textAlign: 'right',
    color: '#666666',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333333',
  },
  billTo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  billToColumn: {
    flex: 1,
  },
  text: {
    fontSize: 12,
    marginBottom: 4,
    color: '#333333',
  },
  smallText: {
    fontSize: 10,
    color: '#666666',
  },
  table: {
    display: 'table',
    width: '100%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    marginBottom: 20,
  },
  tableRow: {
    margin: 'auto',
    flexDirection: 'row',
  },
  tableHeader: {
    backgroundColor: '#f5f5f5',
  },
  tableCol: {
    width: '20%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  tableColDescription: {
    width: '40%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  tableCell: {
    margin: 'auto',
    marginTop: 8,
    marginBottom: 8,
    fontSize: 10,
  },
  tableCellHeader: {
    margin: 'auto',
    marginTop: 8,
    marginBottom: 8,
    fontSize: 10,
    fontWeight: 'bold',
  },
  totals: {
    marginLeft: 'auto',
    width: '40%',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  totalLabel: {
    fontSize: 12,
    textAlign: 'right',
  },
  totalValue: {
    fontSize: 12,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  finalTotal: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    paddingTop: 5,
    marginTop: 5,
  },
  notes: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 5,
  },
  notesTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  notesText: {
    fontSize: 10,
    lineHeight: 1.4,
  },
});

interface InvoicePDFProps {
  invoice: Invoice & {
    client: any;
    items: any[];
  };
  companyInfo: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
  };
}

export const InvoicePDF = ({ invoice, companyInfo }: InvoicePDFProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>NoMoney</Text>
          <Text style={styles.smallText}>{companyInfo.name}</Text>
          <Text style={styles.smallText}>{companyInfo.address}</Text>
          {companyInfo.phone && <Text style={styles.smallText}>{companyInfo.phone}</Text>}
          {companyInfo.email && <Text style={styles.smallText}>{companyInfo.email}</Text>}
        </View>
        <View>
          <Text style={styles.invoiceTitle}>INVOICE</Text>
          <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
        </View>
      </View>

      {/* Bill To Section */}
      <View style={styles.billTo}>
        <View style={styles.billToColumn}>
          <Text style={styles.sectionTitle}>Bill To:</Text>
          <Text style={styles.text}>{invoice.client.name}</Text>
          {invoice.client.company && <Text style={styles.text}>{invoice.client.company}</Text>}
          {invoice.client.address && (
            <Text style={styles.text}>{invoice.client.address}</Text>
          )}
          <Text style={styles.text}>{invoice.client.email}</Text>
          {invoice.client.phone && <Text style={styles.text}>{invoice.client.phone}</Text>}
        </View>
        <View style={styles.billToColumn}>
          <Text style={styles.text}>
            <Text style={{ fontWeight: 'bold' }}>Issue Date: </Text>
            {new Date(invoice.issueDate).toLocaleDateString()}
          </Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: 'bold' }}>Due Date: </Text>
            {new Date(invoice.dueDate).toLocaleDateString()}
          </Text>
          <Text style={styles.text}>
            <Text style={{ fontWeight: 'bold' }}>Status: </Text>
            {invoice.status}
          </Text>
        </View>
      </View>

      {/* Items Table */}
      <View style={styles.table}>
        {/* Header */}
        <View style={[styles.tableRow, styles.tableHeader]}>
          <View style={styles.tableColDescription}>
            <Text style={styles.tableCellHeader}>Description</Text>
          </View>
          <View style={styles.tableCol}>
            <Text style={styles.tableCellHeader}>Qty</Text>
          </View>
          <View style={styles.tableCol}>
            <Text style={styles.tableCellHeader}>Price</Text>
          </View>
          <View style={styles.tableCol}>
            <Text style={styles.tableCellHeader}>Total</Text>
          </View>
        </View>

        {/* Items */}
        {invoice.items.map((item, index) => (
          <View style={styles.tableRow} key={index}>
            <View style={styles.tableColDescription}>
              <Text style={styles.tableCell}>{item.name}</Text>
              {item.description && (
                <Text style={[styles.tableCell, { fontSize: 9, color: '#666' }]}>
                  {item.description}
                </Text>
              )}
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>{item.quantity}</Text>
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>${item.price.toFixed(2)}</Text>
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>${item.total.toFixed(2)}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal:</Text>
          <Text style={styles.totalValue}>${invoice.subtotal.toFixed(2)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Tax (10%):</Text>
          <Text style={styles.totalValue}>${invoice.tax.toFixed(2)}</Text>
        </View>
        <View style={[styles.totalRow, styles.finalTotal]}>
          <Text style={[styles.totalLabel, { fontSize: 14, fontWeight: 'bold' }]}>Total:</Text>
          <Text style={[styles.totalValue, { fontSize: 14 }]}>${invoice.total.toFixed(2)}</Text>
        </View>
      </View>

      {/* Notes */}
      {invoice.notes && (
        <View style={styles.notes}>
          <Text style={styles.notesTitle}>Notes:</Text>
          <Text style={styles.notesText}>{invoice.notes}</Text>
        </View>
      )}

      {/* Footer */}
      <View style={{ marginTop: 'auto', borderTopWidth: 1, paddingTop: 20 }}>
        <Text style={[styles.smallText, { textAlign: 'center' }]}>
          Thank you for your business!
        </Text>
      </View>
    </Page>
  </Document>
);

export default InvoicePDF;