import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Swal from 'sweetalert2';
import telegramConnectionService, {
    type AiAgent,
    type TelegramConnection,
} from '../../services/telegramConnectionService';
export default function TelegramConnections() {
    const [agents, setAgents] = useState<AiAgent[]>([]);
    const [connections, setConnections] = useState<TelegramConnection[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [agentId, setAgentId] = useState('');
    const [botName, setBotName] = useState('SaleMate Telegram Bot');
    const [botToken, setBotToken] = useState('');

    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [agentResponse, connectionResponse] = await Promise.all([
                telegramConnectionService.getAgents(),
                telegramConnectionService.getConnections(),
            ]);

            const agentData = agentResponse.data?.data?.data;
            const connectionData = connectionResponse.data?.data?.data;

            const activeAgents = Array.isArray(agentData)
                ? agentData.filter((agent: AiAgent) => agent.is_active)
                : [];

            setAgents(activeAgents);
            setConnections(
                Array.isArray(connectionData) ? connectionData : []
            );

            if (activeAgents.length > 0 && !agentId) {
                setAgentId(String(activeAgents[0].id));
            }
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Data loading failed.',
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [agentId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleConnect = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!agentId || !botName.trim() || !botToken.trim()) {
            Swal.fire('Validation', 'Please fill in all fields.', 'warning');
            return;
        }

        try {
            setSaving(true);

            const response = await telegramConnectionService.connect({
                ai_agent_id: Number(agentId),
                name: botName.trim(),
                bot_token: botToken.trim(),
            });

            setBotToken('');

            await loadData();

            Swal.fire(
                'Connected!',
                response.data?.message || 'Telegram Bot connected successfully.',
                'success'
            );
        } catch (error: any) {
            Swal.fire(
                'Connection Failed',
                error.response?.data?.message || 'Unable to connect Telegram Bot.',
                'error'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (id: number) => {
        try {
            await telegramConnectionService.toggleStatus(id);
            await loadData();

            Swal.fire('Updated', 'Bot status updated successfully.', 'success');
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Unable to update status.',
                'error'
            );
        }
    };

    const handleDisconnect = async (connection: TelegramConnection) => {
        const result = await Swal.fire({
            title: 'Disconnect Telegram Bot?',
            text: `@${connection.bot_username} will be disconnected from SaleMate.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Disconnect',
            confirmButtonColor: '#dc2626',
        });

        if (!result.isConfirmed) return;

        try {
            await telegramConnectionService.disconnect(connection.id);
            await loadData();

            Swal.fire('Disconnected', 'Telegram Bot disconnected.', 'success');
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Disconnect failed.',
                'error'
            );
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-7">

                <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                        SaleMate / Integrations
                    </p>
                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                        Telegram Connections
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Connect and manage your Telegram sales bots.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">

                    {/* Connection Form */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-2xl">
                                ✈️
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Connect Telegram Bot
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Link your bot to an AI Agent
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleConnect} className="space-y-5">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Select AI Agent
                                </label>

                                <select
                                    value={agentId}
                                    onChange={(e) => setAgentId(e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    required
                                >
                                    <option value="">Choose AI Agent</option>

                                    {agents.map((agent) => (
                                        <option key={agent.id} value={agent.id}>
                                            {agent.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Connection Name
                                </label>

                                <input
                                    value={botName}
                                    onChange={(e) => setBotName(e.target.value)}
                                    placeholder="SaleMate Telegram Bot"
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Telegram Bot Token
                                </label>

                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={botToken}
                                    onChange={(e) => setBotToken(e.target.value)}
                                    placeholder="Enter BotFather token"
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    required
                                />

                                <p className="mt-2 text-xs text-slate-500">
                                    Your token is sent directly to Laravel and
                                    stored encrypted. It is never displayed again.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={saving || agents.length === 0}
                                className="w-full rounded-xl bg-blue-600 px-5 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? 'Connecting...' : 'Connect Telegram Bot'}
                            </button>

                            {agents.length === 0 && !loading && (
                                <p className="text-sm text-amber-600">
                                    No active AI Agent found. Activate an AI Agent first.
                                </p>
                            )}
                        </form>
                    </div>

                    {/* Information */}
                    <div className="space-y-6">
                        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
                            <p className="text-sm font-medium text-blue-100">
                                TELEGRAM INTEGRATION
                            </p>
                            <h2 className="mt-3 text-2xl font-bold">
                                Your AI Sales Assistant
                            </h2>
                            <p className="mt-3 leading-7 text-blue-100">
                                Connect your Telegram bot to SaleMate and
                                prepare it for automated customer support,
                                product inquiries and order collection.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6">
                            <h3 className="font-bold text-slate-900">
                                Connection Checklist
                            </h3>

                            <div className="mt-5 space-y-4 text-sm">
                                {[
                                    'Create a bot with Telegram BotFather',
                                    'Select an active AI Agent',
                                    'Connect your Bot Token',
                                    'Configure the Telegram Webhook',
                                    'Enable AI auto-replies after testing',
                                ].map((item, index) => (
                                    <div key={item} className="flex gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600">
                                            {index + 1}
                                        </span>
                                        <span className="pt-1 text-slate-600">
                                            {item}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Existing Connections */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Connected Bots
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Manage your Telegram integrations.
                            </p>
                        </div>

                        <button
                            onClick={loadData}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <p className="py-10 text-center text-slate-500">
                            Loading connections...
                        </p>
                    ) : connections.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                            <div className="text-4xl">🤖</div>
                            <h3 className="mt-3 font-bold text-slate-800">
                                No Telegram Bots Connected
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Connect your first bot using the form above.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {connections.map((connection) => (
                                <div
                                    key={connection.id}
                                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-2xl">
                                            ✈️
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                {connection.name}
                                            </h3>

                                            <p className="text-sm text-blue-600">
                                                @{connection.bot_username}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Agent: {connection.agent?.name || `#${connection.ai_agent_id}`}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                                            connection.is_active
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {connection.is_active ? 'Active' : 'Inactive'}
                                        </span>

                                        <button
                                            onClick={() => handleToggle(connection.id)}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
                                        >
                                            {connection.is_active ? 'Disable' : 'Enable'}
                                        </button>

                                        <button
                                            onClick={() => handleDisconnect(connection)}
                                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                                        >
                                            Disconnect
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}