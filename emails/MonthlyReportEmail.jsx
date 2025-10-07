// emails/MonthlyReportEmail.jsx
import {
  Body, Container, Head, Heading, Hr, Html, Preview, Text, Section, Row, Column
} from "@react-email/components";

export const MonthlyReportEmail = ({
  username = "User",
  monthName = "Last Month",
  stats = { totalIncome: 0, totalExpenses: 0, netChange: 0, expensesByCategory: {} },
  insights = ["No insights generated."],
}) => (
  <Html>
    <Head />
    <Preview>Your Financial Summary for {monthName} is Here!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>Your Monthly Report for {monthName}</Heading>
        <Text style={paragraph}>Hi {username},</Text>
        <Text style={paragraph}>
          Here’s a summary of your financial activity last month.
        </Text>
        <Hr style={hr} />

        {/* --- FINANCIAL SUMMARY --- */}
        <Section style={section}>
          <Row>
            <Column style={column}><strong>Total Income:</strong></Column>
            <Column style={valueColumn}>${stats.totalIncome.toFixed(2)}</Column>
          </Row>
          <Row>
            <Column style={column}><strong>Total Expenses:</strong></Column>
            <Column style={valueColumn}>${stats.totalExpenses.toFixed(2)}</Column>
          </Row>
          <Row>
            <Column style={column}><strong>Net Change:</strong></Column>
            <Column style={valueColumn}><span style={{ color: stats.netChange >= 0 ? '#00C49F' : '#FF8042' }}>${stats.netChange.toFixed(2)}</span></Column>
          </Row>
        </Section>
        <Hr style={hr} />

        {/* --- EXPENSE BREAKDOWN --- */}
        <Heading as="h2" style={subheading}>Expense Breakdown</Heading>
        <Section style={section}>
          {Object.entries(stats.expensesByCategory).map(([category, amount]) => (
            <Row key={category}>
              <Column style={column}>{category}:</Column>
              <Column style={valueColumn}>${amount.toFixed(2)}</Column>
            </Row>
          ))}
        </Section>
        <Hr style={hr} />

        {/* --- AI INSIGHTS --- */}
        <Heading as="h2" style={subheading}>AI Insights ✨</Heading>
        <Section style={section}>
          {insights.map((insight, index) => (
            <Text key={index} style={insightText}>• {insight}</Text>
          ))}
        </Section>
        
        <Hr style={hr} />
        <Text style={paragraph}>— The Wealth App Team</Text>
      </Container>
    </Body>
  </Html>
);

// --- Styles ---
const main = { backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" };
const container = { backgroundColor: "#ffffff", margin: "0 auto", padding: "20px 40px 48px", marginBottom: "64px", border: "1px solid #f0f0f0", borderRadius: "4px" };
const heading = { fontSize: "28px", fontWeight: "700", color: "#484848" };
const subheading = { fontSize: "22px", fontWeight: "600", color: "#484848", marginTop: "20px" };
const section = { margin: "24px 0" };
const paragraph = { color: "#484848", fontSize: "16px", lineHeight: "1.5" };
const insightText = { color: "#484848", fontSize: "16px", lineHeight: "1.5", margin: "8px 0" };
const hr = { borderColor: "#f0f0f0", margin: "20px 0" };
const column = { width: "70%" };
const valueColumn = { width: "30%", textAlign: "right", fontWeight: "bold" };