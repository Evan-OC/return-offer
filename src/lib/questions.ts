// Starter question bank for the Technicals and Behavioral decks.
export const TECH: [string, string][] = [
['Walk me through the three financial statements.','The income statement shows revenue, expenses and net income over a period. The balance sheet shows assets, liabilities and equity at one point in time. The cash flow statement starts with net income, adjusts for non-cash items and working capital, then adds investing and financing flows to show the change in cash.'],
['How do the three statements link together?','Net income starts the cash flow statement and flows into retained earnings. Ending cash becomes cash on the balance sheet. Depreciation, capex and working capital connect the cash flow statement to PP&E and current assets and liabilities.'],
['Depreciation goes up by $10. Walk it through (40% tax rate).','Income statement: pre-tax income falls $10, net income falls $6. Cash flow: net income −6, add back +10, so cash rises $4. Balance sheet: cash +4, PP&E −10, assets −6; retained earnings −6, so it balances.'],
['What is the difference between enterprise value and equity value?','Equity value is what the company is worth to shareholders: share price times diluted shares. Enterprise value is the core business’s value to all capital providers: equity value plus debt, preferred and noncontrolling interests, minus cash.'],
['What are the main ways to value a company?','Comparable companies and precedent transactions (relative value, based on multiples), and a discounted cash flow analysis (intrinsic value, based on projected cash flows).'],
['Walk me through a DCF.','Project unlevered free cash flow for 5 to 10 years. Calculate a terminal value with a perpetuity growth rate or exit multiple. Discount everything back at the WACC to get enterprise value, subtract net debt for equity value, and divide by diluted shares.'],
['What is WACC?','The weighted average cost of capital: cost of equity times the equity weight, plus after-tax cost of debt times the debt weight. Cost of equity usually comes from CAPM: risk-free rate plus beta times the equity risk premium.'],
['Why use EV/EBITDA instead of P/E?','EV/EBITDA is capital-structure neutral: EBITDA is before interest, and EV includes debt. P/E is affected by leverage, interest and taxes, so it is harder to compare companies with different balance sheets.'],
['What happens to bond prices when rates rise?','They fall. Price and yield move in opposite directions, and longer-duration bonds fall more for the same move in rates.'],
['What is duration?','How sensitive a bond’s price is to rate changes, roughly the percent price change for a 1% move in yield. Longer maturities and lower coupons mean higher duration.'],
['What does an inverted yield curve signal?','Short-term yields are above long-term yields. It has often come before recessions because markets expect rate cuts.'],
['How do higher rates affect stocks?','Future cash flows are discounted at a higher rate, so valuations fall, especially for growth stocks. Borrowing gets more expensive and the dollar tends to strengthen.'],
['What makes a call option more valuable?','A higher underlying price, higher volatility, and more time to expiration.'],
['Pitch me a stock.','The company in one line, your thesis (two or three reasons the market is wrong), valuation and a price target, catalysts, and the main risks. Keep it under two minutes and know the numbers cold.'],
['Where are the markets today?','Check the morning of your interview: the S&P 500 level, the 10-year Treasury yield, the Fed funds rate, and one story moving markets this week, with your view on it.']];
export const BEHAV: [string, string][] = [
['Tell me about yourself.','Under 90 seconds: where you are now, the experiences that pulled you toward finance, and why this role is the next step. End on why you are excited to talk to them.'],
['Why finance?','A specific moment that got you interested, what you have done since (classes, clubs, projects, investing), and what you like about the work day to day.'],
['Why this firm?','Name people you have talked to and what they told you. Mention something specific about the group or culture, and connect it to what you want to learn.'],
['Why this group?','What draws you to the day-to-day work, and show you understand how it differs from the other paths you considered.'],
['Tell me about a time you failed.','Pick a real one, own your part, say what you changed after, and end on the result.'],
['Tell me about a time you worked on a team.','Use STAR: Situation, Task, Action, Result. Focus on what you did and quantify the result if you can.'],
['What is your biggest weakness?','A real but manageable weakness, an example, and the concrete steps you are taking to fix it.'],
['What questions do you have for us?','Two or three specific ones: what separates the best interns, what a day on the desk looks like, and something you learned from your networking calls.']];
