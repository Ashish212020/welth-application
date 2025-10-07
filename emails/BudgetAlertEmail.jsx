// emails/BudgetAlertEmail.jsx
import {
  Body, Container, Head, Heading, Hr, Html, Preview, Text,
} from "@react-email/components";

export const BudgetAlertEmail = ({
  username = "User",
  budgetAmount = 5000,
  currentExpenses = 4500,
  percentageUsed = 90,
}) => (
  <Html>
    <Head />
    <Preview>You're Nearing Your Monthly Budget Limit!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>Budget Alert</Heading>
        <Text style={paragraph}>Hi {username},</Text>
        <Text style={paragraph}>
          This is an automated alert to let you know that you have used{" "}
          <strong>{percentageUsed.toFixed(0)}%</strong> of your monthly budget of{" "}
          <strong>${budgetAmount.toFixed(2)}</strong>.
        </Text>
        <Hr style={hr} />
        <Text style={paragraph}>
          <strong>Current Month's Expenses:</strong> ${currentExpenses.toFixed(2)}
        </Text>
        <Text style={paragraph}>
          <strong>Remaining Budget:</strong> ${(budgetAmount - currentExpenses).toFixed(2)}
        </Text>
        <Hr style={hr} />
        <Text style={paragraph}>
          Keep an eye on your spending to stay within your financial goals.
        </Text>
        <Text style={paragraph}>— The Wealth App Team</Text>
      </Container>
    </Body>
  </Html>
);

// --- Styles for the email ---
const main = { backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" };
const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
  border: "1px solid #f0f0f0",
  borderRadius: "4px",
};
const heading = {
  fontSize: "32px",
  lineHeight: "1.3",
  fontWeight: "700",
  color: "#484848",
  padding: "0 40px",
};
const paragraph = { color: "#484848", fontSize: "18px", lineHeight: "1.4", padding: "0 40px" };
const hr = { borderColor: "#f0f0f0", margin: "20px 0" };