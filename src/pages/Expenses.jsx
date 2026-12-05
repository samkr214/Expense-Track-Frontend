import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";

import {
    getExpenses,
    getCategories,
    deleteExpense
} from "../api";

import { useRealtimeExpenses } from "../hooks/useRealtimeExpenses";

function Expenses() {

    const token = localStorage.getItem("expenseToken");

    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Refresh expenses when a real-time event arrives
    const refreshExpenses = useCallback(async () => {
        try {
            const expensesData = await getExpenses(token);
            setExpenses(expensesData);
        } catch (error) {
            setError(error.message);
        }
    }, [token]);

    // Initial loading of expenses and categories
    useEffect(() => {

        async function loadData() {

            try {
                setLoading(true);
                setError("");

                const [expensesData, categoriesData] =
                    await Promise.all([
                        getExpenses(token),
                        getCategories(token)
                    ]);

                setExpenses(expensesData);
                setCategories(categoriesData);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        if (token) {
            loadData();
        } else {
            setError("You are not logged in.");
            setLoading(false);
        }

    }, [token]);

    // Socket.IO connection
    const connectionStatus = useRealtimeExpenses(
        token,
        refreshExpenses
    );

    // Find category name using category ID
    function getCategoryName(categoryId) {

        const category = categories.find(
            (category) =>
                String(category.id) === String(categoryId)
        );

        return category
            ? category.name
            : "Unknown Category";
    }

    // Delete expense
    async function handleDelete(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            await deleteExpense(token, id);

            // Update current screen immediately
            setExpenses((currentExpenses) =>
                currentExpenses.filter(
                    (expense) => expense.id !== id
                )
            );

        } catch (error) {
            setError(error.message);
        }
    }

    if (loading) {
        return (
            <div>
                <h1>Expenses</h1>
                <p>Loading expenses...</p>
            </div>
        );
    }

    return (
        <div className="expenses-page">

            <div className="expenses-header">

                <div>
                    <h1>Expenses</h1>

                    <p>
                        Manage your recorded expenses
                    </p>

                    <p>
                        Real-Time Status:{" "}
                        <strong
                            style={{
                                color:
                                    connectionStatus === "Connected"
                                        ? "green"
                                        : connectionStatus === "Disconnected"
                                        ? "red"
                                        : "orange"
                            }}
                        >
                            {connectionStatus}
                        </strong>
                    </p>
                </div>

                <Link
                    to="/expenses/new"
                    className="add-button"
                >
                    + Add Expense
                </Link>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {expenses.length === 0 ? (

                <p>
                    No expenses found.
                </p>

            ) : (

                <div className="expenses-list">

                    {expenses.map((expense) => (

                        <div
                            className="expense-card"
                            key={expense.id}
                        >

                            <h3>
                                {expense.title}
                            </h3>

                            <p>
                                ₹
                                {Number(
                                    expense.amount
                                ).toFixed(2)}
                            </p>

                            <p>
                                Category:{" "}
                                {getCategoryName(
                                    expense.categoryId
                                )}
                            </p>

                            <p>
                                Date: {expense.date}
                            </p>

                            {expense.description && (
                                <p>
                                    {expense.description}
                                </p>
                            )}

                            <button
                                className="delete-button"
                                onClick={() =>
                                    handleDelete(expense.id)
                                }
                            >
                                Delete
                            </button>

                            <Link
                                className="edit-button"
                                to={`/expenses/${expense.id}/edit`}
                            >
                                Edit
                            </Link>

                            <hr />

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default Expenses;