import { Card, CardTitle, CardDescription } from "@/components/ui/Card";

export default function Education() {
    return (
        <div className="space-y-8 max-w-4xl">
            <div>
                <h1 className="text-3xl font-bold text-white">Knowledge Base</h1>
                <p className="text-gray-400 mt-1">Understanding Network Metrics & Input Lag.</p>
            </div>

            <div className="space-y-6">
                <section>
                    <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                        <span className="w-2 h-8 bg-primary rounded-full"></span>
                        Ping (Latency)
                    </h2>
                    <Card className="bg-surface/40">
                        <p className="text-gray-300 leading-relaxed">
                            <strong>Ping</strong> is the time (measured in milliseconds) it takes for a data packet to travel from your computer to the game server and back.
                            Think of it as the "reaction speed" of your connection.
                        </p>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                            <div className="p-4 rounded bg-green-500/10 border border-green-500/20">
                                <div className="text-2xl font-bold text-green-400">0-30 ms</div>
                                <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Excellent</div>
                            </div>
                            <div className="p-4 rounded bg-yellow-500/10 border border-yellow-500/20">
                                <div className="text-2xl font-bold text-yellow-400">30-60 ms</div>
                                <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Good</div>
                            </div>
                            <div className="p-4 rounded bg-red-500/10 border border-red-500/20">
                                <div className="text-2xl font-bold text-red-400">100+ ms</div>
                                <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Laggy</div>
                            </div>
                        </div>
                    </Card>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-secondary mb-4 flex items-center gap-2">
                        <span className="w-2 h-8 bg-secondary rounded-full"></span>
                        Jitter (Stability)
                    </h2>
                    <Card className="bg-surface/40">
                        <p className="text-gray-300 leading-relaxed">
                            <strong>Jitter</strong> measures the <em>variance</em> in your ping time. A low average ping (e.g., 20ms) is useless if it spikes to 100ms every few seconds.
                            High jitter causes "rubber-banding" where characters teleport or your shots don't register smoothly.
                        </p>
                        <ul className="mt-4 space-y-2 list-disc list-inside text-gray-400">
                            <li>Ideally should be less than <span className="text-white font-bold">5ms</span>.</li>
                            <li>Main cause: Wi-Fi interference or network congestion.</li>
                        </ul>
                    </Card>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-accent mb-4 flex items-center gap-2">
                        <span className="w-2 h-8 bg-accent rounded-full"></span>
                        Input Lag vs Network Lag
                    </h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <Card className="bg-surface/40">
                            <CardTitle className="text-base text-white">Input Lag</CardTitle>
                            <CardDescription>Local Hardware Delay</CardDescription>
                            <p className="text-sm text-gray-400 mt-2">
                                The delay between moving your mouse and seeing the movement on screen. Caused by low FPS, V-Sync, or slow monitor response time.
                            </p>
                        </Card>
                        <Card className="bg-surface/40">
                            <CardTitle className="text-base text-white">Network Lag</CardTitle>
                            <CardDescription>Internet Connection Delay</CardDescription>
                            <p className="text-sm text-gray-400 mt-2">
                                The delay between your game client and the server. Caused by distance, routing, or bad internet.
                            </p>
                        </Card>
                    </div>
                </section>
            </div>
        </div>
    );
}
