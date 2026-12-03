--[[
	🌈 OBBY ARCOÍRIS: ¡Escapa de la lava!
	--------------------------------------
	Un solo Script que construye todo el juego al darle a Play:
	  • 7 etapas con checkpoints (saltos, zigzag, láseres, plataformas
	    móviles, barra giratoria, plataformas que desaparecen y trampolines)
	  • Lava mortal debajo de todo el recorrido
	  • Monedas para recoger y una tienda (velocidad y súper salto)
	  • Marcador con Etapa, Monedas y Victorias (se guarda con DataStore)

	CÓMO USARLO:
	  1. Abre Roblox Studio y crea un juego nuevo con la plantilla "Baseplate".
	  2. En el Explorador, clic derecho en ServerScriptService > Insert Object > Script.
	  3. Borra lo que tenga y pega TODO este archivo.
	  4. Pulsa Play. ¡Listo!
]]

------------------------------------------------------------------------
-- SERVICIOS Y AJUSTES
------------------------------------------------------------------------
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local DataStoreService = game:GetService("DataStoreService")

local AJUSTES = {
	AlturaInicio = 20,          -- altura del recorrido sobre la lava
	PrecioVelocidad = 20,       -- monedas que cuesta la mejora de velocidad
	PrecioSalto = 20,           -- monedas que cuesta el súper salto
	PremioVictoria = 25,        -- monedas extra al llegar a la meta
	SegundosMonedaReaparece = 10,
	NombreDataStore = "ObbyArcoiris_v1",
}

local NUM_ETAPAS = 7

------------------------------------------------------------------------
-- UTILIDADES
------------------------------------------------------------------------
local mapa = Instance.new("Folder")
mapa.Name = "ObbyArcoiris"
mapa.Parent = workspace

local function crearParte(props)
	local p = Instance.new("Part")
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if props.Shape then
		p.Shape = props.Shape
	end
	for clave, valor in pairs(props) do
		if clave ~= "Parent" and clave ~= "Shape" then
			p[clave] = valor
		end
	end
	p.Parent = props.Parent or mapa
	return p
end

local function colorEtapa(n)
	return Color3.fromHSV(((n - 1) / NUM_ETAPAS) % 1, 0.7, 1)
end

local function plataforma(pos, tam, color, material)
	return crearParte({
		Name = "Plataforma",
		Position = pos,
		Size = tam,
		Color = color or Color3.fromRGB(240, 240, 240),
		Material = material or Enum.Material.SmoothPlastic,
	})
end

local function etiqueta(parte, texto, color, altura)
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(220, 50)
	bb.StudsOffset = Vector3.new(0, altura or 4, 0)
	bb.MaxDistance = 120
	local tl = Instance.new("TextLabel")
	tl.Size = UDim2.fromScale(1, 1)
	tl.BackgroundTransparency = 1
	tl.Text = texto
	tl.TextColor3 = color or Color3.new(1, 1, 1)
	tl.TextStrokeTransparency = 0
	tl.Font = Enum.Font.FredokaOne
	tl.TextScaled = true
	tl.Parent = bb
	bb.Parent = parte
	return tl
end

-- Devuelve humanoid, personaje y jugador a partir de una pieza tocada
local function infoDe(hit)
	local modelo = hit:FindFirstAncestorOfClass("Model")
	if not modelo then return nil end
	local hum = modelo:FindFirstChildOfClass("Humanoid")
	if not hum then return nil end
	return hum, modelo, Players:GetPlayerFromCharacter(modelo)
end

local function matar(hit)
	local hum = infoDe(hit)
	if hum and hum.Health > 0 then
		hum.Health = 0
	end
end

-- Todo lo que se anima cada frame se apunta aquí
local animados = {}
RunService.Heartbeat:Connect(function()
	local t = time()
	for _, f in ipairs(animados) do
		f(t)
	end
end)

-- Piezas mortales que se mueven: se revisan por solapamiento cada frame
-- (Touched no siempre detecta piezas ancladas movidas por CFrame)
local mortalesDinamicos = {}
local paramsSolape = OverlapParams.new()
paramsSolape.FilterType = Enum.RaycastFilterType.Exclude
paramsSolape.FilterDescendantsInstances = { mapa }

RunService.Heartbeat:Connect(function()
	for _, parte in ipairs(mortalesDinamicos) do
		if parte:GetAttribute("Activo") ~= false then
			for _, tocada in ipairs(workspace:GetPartsInPart(parte, paramsSolape)) do
				matar(tocada)
			end
		end
	end
end)

------------------------------------------------------------------------
-- INTERFAZ: mensajes en pantalla
------------------------------------------------------------------------
local avisoToken = {}

local function avisar(jugador, texto, color)
	local gui = jugador:FindFirstChild("PlayerGui")
	if not gui then return end
	local pantalla = gui:FindFirstChild("ObbyUI")
	if not pantalla then
		pantalla = Instance.new("ScreenGui")
		pantalla.Name = "ObbyUI"
		pantalla.ResetOnSpawn = false
		local tl = Instance.new("TextLabel")
		tl.Name = "Aviso"
		tl.AnchorPoint = Vector2.new(0.5, 0)
		tl.Position = UDim2.fromScale(0.5, 0.12)
		tl.Size = UDim2.fromScale(0.6, 0.08)
		tl.BackgroundTransparency = 1
		tl.Font = Enum.Font.FredokaOne
		tl.TextScaled = true
		tl.TextStrokeTransparency = 0
		tl.Visible = false
		tl.Parent = pantalla
		pantalla.Parent = gui
	end
	local tl = pantalla.Aviso
	tl.Text = texto
	tl.TextColor3 = color or Color3.new(1, 1, 1)
	tl.Visible = true
	local token = {}
	avisoToken[jugador] = token
	task.delay(2.5, function()
		if avisoToken[jugador] == token then
			tl.Visible = false
		end
	end)
end

------------------------------------------------------------------------
-- DATOS DEL JUGADOR (marcador + guardado)
------------------------------------------------------------------------
local store
do
	local ok, resultado = pcall(function()
		return DataStoreService:GetDataStore(AJUSTES.NombreDataStore)
	end)
	if ok then
		store = resultado
	else
		warn("[Obby] DataStore no disponible (actívalo en Game Settings > Security). No se guardará el progreso.")
	end
end

local function stats(jugador)
	local ls = jugador:FindFirstChild("leaderstats")
	if not ls then return nil end
	return ls.Etapa, ls.Monedas, ls.Victorias
end

local function guardar(jugador)
	if not store then return end
	local etapa, monedas, victorias = stats(jugador)
	if not etapa then return end
	local datos = { Etapa = etapa.Value, Monedas = monedas.Value, Victorias = victorias.Value }
	local ok, err = pcall(function()
		store:SetAsync("jugador_" .. jugador.UserId, datos)
	end)
	if not ok then
		warn("[Obby] Error guardando a " .. jugador.Name .. ": " .. tostring(err))
	end
end

------------------------------------------------------------------------
-- CONSTRUCCIÓN DEL MAPA
------------------------------------------------------------------------
local checkpoints = {} -- checkpoints[n] = pieza donde reaparecer en la etapa n
local Y = AJUSTES.AlturaInicio

-- Desactiva otros SpawnLocation (el de la plantilla Baseplate)
for _, obj in ipairs(workspace:GetDescendants()) do
	if obj:IsA("SpawnLocation") then
		obj.Enabled = false
	end
end

-- Lava
local lava = crearParte({
	Name = "Lava",
	Size = Vector3.new(600, 2, 1400),
	Position = Vector3.new(0, 2, 500),
	Color = Color3.fromRGB(255, 85, 0),
	Material = Enum.Material.CrackedLava,
	CanCollide = false,
})
lava.Touched:Connect(matar)
TweenService:Create(
	lava,
	TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true),
	{ Position = lava.Position + Vector3.new(0, 3, 0) }
):Play()

-- Monedas
local function moneda(pos)
	local m = crearParte({
		Name = "Moneda",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(0.4, 2.5, 2.5),
		Position = pos,
		Color = Color3.fromRGB(255, 205, 40),
		Material = Enum.Material.Neon,
		CanCollide = false,
	})
	local fase = pos.Z
	table.insert(animados, function(t)
		m.CFrame = CFrame.new(pos + Vector3.new(0, math.sin(t * 2 + fase) * 0.3, 0)) * CFrame.Angles(0, t * 2.5, 0)
	end)
	m.Touched:Connect(function(hit)
		local _, _, jugador = infoDe(hit)
		if not jugador or m.Transparency > 0 then return end
		local _, monedas = stats(jugador)
		if not monedas then return end
		monedas.Value += 1
		m.Transparency = 1
		m.CanTouch = false
		task.delay(AJUSTES.SegundosMonedaReaparece, function()
			m.Transparency = 0
			m.CanTouch = true
		end)
	end)
end

-- Plataforma de checkpoint. Devuelve el borde final en Z.
local function checkpoint(n, zBorde, y)
	local cz = zBorde + 8
	plataforma(Vector3.new(0, y, cz), Vector3.new(16, 1, 16), Color3.fromRGB(245, 245, 245))
	local pad = crearParte({
		Name = "Checkpoint" .. n,
		Size = Vector3.new(7, 0.4, 7),
		Position = Vector3.new(0, y + 0.7, cz),
		Color = colorEtapa(n),
		Material = Enum.Material.Neon,
	})
	etiqueta(pad, "⭐ Etapa " .. n, colorEtapa(n), 5)
	checkpoints[n] = pad
	pad.Touched:Connect(function(hit)
		local hum, _, jugador = infoDe(hit)
		if not jugador or hum.Health <= 0 then return end
		local etapa = stats(jugador)
		if etapa and n > etapa.Value then
			etapa.Value = n
			avisar(jugador, "¡Checkpoint! Etapa " .. n, colorEtapa(n))
		end
	end)
	return cz + 8
end

------------------------------------------------------------------------
-- ZONA DE INICIO + TIENDA
------------------------------------------------------------------------
plataforma(Vector3.new(0, Y, 0), Vector3.new(40, 1, 40), Color3.fromRGB(250, 250, 250))

local inicio = Instance.new("SpawnLocation")
inicio.Name = "InicioObby"
inicio.Anchored = true
inicio.Size = Vector3.new(8, 0.4, 8)
inicio.Position = Vector3.new(0, Y + 0.7, -8)
inicio.Color = colorEtapa(1)
inicio.Material = Enum.Material.Neon
inicio.Duration = 0 -- sin campo de fuerza
inicio.Parent = mapa
checkpoints[1] = inicio
etiqueta(inicio, "🌈 OBBY ARCOÍRIS 🌈", Color3.new(1, 1, 1), 7)
etiqueta(inicio, "¡No toques la lava!", Color3.fromRGB(255, 120, 60), 5)

local function puestoTienda(pos, clave, titulo, precio, color, aplicar)
	local pad = crearParte({
		Name = "Tienda",
		Size = Vector3.new(6, 0.4, 6),
		Position = pos,
		Color = color,
		Material = Enum.Material.Neon,
	})
	etiqueta(pad, titulo .. " (" .. precio .. " 🪙)", color, 4)
	local espera = {}
	pad.Touched:Connect(function(hit)
		local hum, _, jugador = infoDe(hit)
		if not jugador or hum.Health <= 0 or espera[jugador] then return end
		espera[jugador] = true
		task.delay(2, function() espera[jugador] = nil end)
		if hum:GetAttribute(clave) then
			avisar(jugador, "Ya tienes " .. titulo .. " en esta vida", color)
			return
		end
		local _, monedas = stats(jugador)
		if not monedas then return end
		if monedas.Value >= precio then
			monedas.Value -= precio
			hum:SetAttribute(clave, true)
			aplicar(hum)
			avisar(jugador, "¡Compraste " .. titulo .. "!", color)
		else
			avisar(jugador, "Necesitas " .. precio .. " monedas", Color3.fromRGB(255, 90, 90))
		end
	end)
end

puestoTienda(Vector3.new(-13, Y + 0.7, -12), "MejoraVelocidad", "Velocidad", AJUSTES.PrecioVelocidad,
	Color3.fromRGB(80, 200, 255), function(hum)
		hum.WalkSpeed = 24
	end)
puestoTienda(Vector3.new(13, Y + 0.7, -12), "MejoraSalto", "Súper salto", AJUSTES.PrecioSalto,
	Color3.fromRGB(140, 255, 120), function(hum)
		hum.UseJumpPower = true
		hum.JumpPower = 65
	end)

local z = 20 -- borde delantero de la zona de inicio

------------------------------------------------------------------------
-- ETAPA 1: Saltos sencillos
------------------------------------------------------------------------
do
	local c = colorEtapa(1)
	for i = 1, 6 do
		local pz = z + 4 + 3
		local px = math.sin(i * 1.7) * 4
		plataforma(Vector3.new(px, Y, pz), Vector3.new(6, 1, 6), c)
		if i % 2 == 0 then
			moneda(Vector3.new(px, Y + 3, pz))
		end
		z = pz + 3
	end
	z = checkpoint(2, z + 4, Y)
end

------------------------------------------------------------------------
-- ETAPA 2: Zigzag subiendo
------------------------------------------------------------------------
do
	local c = colorEtapa(2)
	for i = 1, 8 do
		local pz = z + 3.5 + 1.5
		local px = (i % 2 == 0) and 3 or -3
		Y += 1
		plataforma(Vector3.new(px, Y, pz), Vector3.new(3, 1, 3), c)
		if i == 4 or i == 8 then
			moneda(Vector3.new(px, Y + 3, pz))
		end
		z = pz + 1.5
	end
	z = checkpoint(3, z + 4, Y)
end

------------------------------------------------------------------------
-- ETAPA 3: Pasillo de láseres intermitentes
------------------------------------------------------------------------
do
	local c = colorEtapa(3)
	local largo = 70
	plataforma(Vector3.new(0, Y, z + largo / 2), Vector3.new(10, 1, largo), c)
	for i = 1, 6 do
		local lz = z + i * 10
		local laser = crearParte({
			Name = "Laser",
			Size = Vector3.new(10, 3, 0.6),
			Position = Vector3.new(0, Y + 2, lz),
			Color = Color3.fromRGB(255, 30, 30),
			Material = Enum.Material.Neon,
			CanCollide = false,
		})
		table.insert(mortalesDinamicos, laser)
		local fase = i * 0.8
		table.insert(animados, function(t)
			local encendido = math.sin(t * 2.2 + fase) > -0.2
			if laser:GetAttribute("Activo") ~= encendido then
				laser:SetAttribute("Activo", encendido)
				laser.Transparency = encendido and 0.1 or 0.85
			end
		end)
		moneda(Vector3.new(3, Y + 2, lz + 5))
	end
	z = checkpoint(4, z + largo + 3, Y)
end

------------------------------------------------------------------------
-- ETAPA 4: Plataformas móviles
------------------------------------------------------------------------
do
	local c = colorEtapa(4)
	for i = 1, 5 do
		local pz = z + 4 + 3
		local base = Vector3.new(0, Y, pz)
		local p = plataforma(base, Vector3.new(6, 1, 6), c)
		local fase = i * 1.1
		local vel, amp = 1.3, 9
		table.insert(animados, function(t)
			local x = math.sin(t * vel + fase) * amp
			p.CFrame = CFrame.new(base + Vector3.new(x, 0, 0))
			-- la velocidad hace que la plataforma "arrastre" al jugador
			p.AssemblyLinearVelocity = Vector3.new(math.cos(t * vel + fase) * amp * vel, 0, 0)
		end)
		z = pz + 3
	end
	moneda(Vector3.new(0, Y + 3, z - 3))
	z = checkpoint(5, z + 4, Y)
end

------------------------------------------------------------------------
-- ETAPA 5: Disco con barra giratoria
------------------------------------------------------------------------
do
	local c = colorEtapa(5)
	local radio = 16
	local cz = z + 3 + radio
	crearParte({
		Name = "Disco",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(1, radio * 2, radio * 2),
		CFrame = CFrame.new(0, Y, cz) * CFrame.Angles(0, 0, math.rad(90)),
		Color = c,
		Material = Enum.Material.SmoothPlastic,
	})
	crearParte({
		Name = "Eje",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(5, 3, 3),
		CFrame = CFrame.new(0, Y + 3, cz) * CFrame.Angles(0, 0, math.rad(90)),
		Color = Color3.fromRGB(40, 40, 40),
		Material = Enum.Material.Metal,
	})
	local centro = Vector3.new(0, Y + 1.5, cz)
	for k = 0, 1 do
		local barra = crearParte({
			Name = "BarraGiratoria",
			Size = Vector3.new(radio * 2, 1, 1),
			Position = centro,
			Color = Color3.fromRGB(255, 30, 30),
			Material = Enum.Material.Neon,
			CanCollide = false,
		})
		table.insert(mortalesDinamicos, barra)
		table.insert(animados, function(t)
			barra.CFrame = CFrame.new(centro) * CFrame.Angles(0, t * 1.4 + k * math.pi / 2, 0)
		end)
	end
	moneda(Vector3.new(-9, Y + 3, cz))
	moneda(Vector3.new(9, Y + 3, cz))
	z = checkpoint(6, cz + radio + 3, Y)
end

------------------------------------------------------------------------
-- ETAPA 6: Plataformas que desaparecen
------------------------------------------------------------------------
do
	local c = colorEtapa(6)
	for i = 1, 8 do
		local pz = z + 3.5 + 2.5
		local px = math.sin(i * 2.3) * 3
		local p = plataforma(Vector3.new(px, Y, pz), Vector3.new(5, 1, 5), c, Enum.Material.Glass)
		p.Transparency = 0.2
		local ocupada = false
		p.Touched:Connect(function(hit)
			if ocupada or not infoDe(hit) then return end
			ocupada = true
			TweenService:Create(p, TweenInfo.new(0.6), { Transparency = 0.9 }):Play()
			task.wait(0.6)
			p.CanCollide = false
			task.wait(3)
			p.CanCollide = true
			p.Transparency = 0.2
			ocupada = false
		end)
		if i == 5 then
			moneda(Vector3.new(px, Y + 3, pz))
		end
		z = pz + 2.5
	end
	z = checkpoint(7, z + 4, Y)
end

------------------------------------------------------------------------
-- ETAPA 7: Trampolines hacia la cima
------------------------------------------------------------------------
do
	local c = colorEtapa(7)
	for i = 1, 3 do
		local tz = z + 3 + 4
		plataforma(Vector3.new(0, Y, tz), Vector3.new(8, 1, 8), Color3.fromRGB(245, 245, 245))
		local tramp = crearParte({
			Name = "Trampolin",
			Size = Vector3.new(6, 0.5, 6),
			Position = Vector3.new(0, Y + 0.75, tz),
			Color = c,
			Material = Enum.Material.Neon,
		})
		etiqueta(tramp, "⬆ ¡Salta!", c, 3)
		local espera = {}
		tramp.Touched:Connect(function(hit)
			local hum, modelo = infoDe(hit)
			if not hum or espera[modelo] then return end
			local raiz = modelo:FindFirstChild("HumanoidRootPart")
			if not raiz then return end
			espera[modelo] = true
			raiz.AssemblyLinearVelocity = Vector3.new(raiz.AssemblyLinearVelocity.X, 95, raiz.AssemblyLinearVelocity.Z)
			task.delay(0.5, function() espera[modelo] = nil end)
		end)
		z = tz + 4
		Y += 12
		-- plataforma alta a la que se llega con el trampolín
		local az = z + 2 + 5
		plataforma(Vector3.new(0, Y, az), Vector3.new(10, 1, 10), c)
		moneda(Vector3.new(0, Y + 3, az))
		z = az + 5
	end
end

------------------------------------------------------------------------
-- META
------------------------------------------------------------------------
do
	local mz = z + 4 + 10
	plataforma(Vector3.new(0, Y, mz), Vector3.new(20, 1, 20), Color3.fromRGB(255, 215, 0), Enum.Material.Foil)
	local meta = crearParte({
		Name = "Meta",
		Size = Vector3.new(10, 0.4, 10),
		Position = Vector3.new(0, Y + 0.7, mz),
		Color = Color3.fromRGB(255, 240, 120),
		Material = Enum.Material.Neon,
	})
	local trofeo = crearParte({
		Name = "Trofeo",
		Shape = Enum.PartType.Ball,
		Size = Vector3.new(4, 4, 4),
		Position = Vector3.new(0, Y + 9, mz + 6),
		Color = Color3.fromRGB(255, 200, 0),
		Material = Enum.Material.Neon,
		CanCollide = false,
	})
	local posTrofeo = trofeo.Position
	table.insert(animados, function(t)
		trofeo.Position = posTrofeo + Vector3.new(0, math.sin(t * 1.5) * 0.8, 0)
	end)
	etiqueta(meta, "🏆 ¡META! 🏆", Color3.fromRGB(255, 230, 80), 6)

	local confeti = Instance.new("ParticleEmitter")
	confeti.Rate = 0
	confeti.Lifetime = NumberRange.new(2, 3)
	confeti.Speed = NumberRange.new(25, 40)
	confeti.SpreadAngle = Vector2.new(40, 40)
	confeti.Acceleration = Vector3.new(0, -30, 0)
	confeti.Size = NumberSequence.new(0.5)
	confeti.Color = ColorSequence.new({
		ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 60, 60)),
		ColorSequenceKeypoint.new(0.5, Color3.fromRGB(60, 255, 120)),
		ColorSequenceKeypoint.new(1, Color3.fromRGB(80, 140, 255)),
	})
	confeti.Parent = meta

	local terminando = {}
	meta.Touched:Connect(function(hit)
		local hum, modelo, jugador = infoDe(hit)
		if not jugador or hum.Health <= 0 or terminando[jugador] then return end
		local etapa, monedas, victorias = stats(jugador)
		if not etapa or etapa.Value < NUM_ETAPAS then return end -- sin trampas
		terminando[jugador] = true
		victorias.Value += 1
		monedas.Value += AJUSTES.PremioVictoria
		confeti:Emit(120)
		avisar(jugador, "🏆 ¡GANASTE! +" .. AJUSTES.PremioVictoria .. " monedas 🏆", Color3.fromRGB(255, 230, 80))
		task.wait(3)
		etapa.Value = 1
		if modelo.Parent then
			modelo:PivotTo(checkpoints[1].CFrame + Vector3.new(0, 4, 0))
		end
		guardar(jugador)
		terminando[jugador] = nil
	end)
end

------------------------------------------------------------------------
-- JUGADORES
------------------------------------------------------------------------
local function alEntrar(jugador)
	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	local etapa = Instance.new("IntValue")
	etapa.Name = "Etapa"
	etapa.Value = 1
	etapa.Parent = ls
	local monedas = Instance.new("IntValue")
	monedas.Name = "Monedas"
	monedas.Parent = ls
	local victorias = Instance.new("IntValue")
	victorias.Name = "Victorias"
	victorias.Parent = ls

	if store then
		local ok, datos = pcall(function()
			return store:GetAsync("jugador_" .. jugador.UserId)
		end)
		if ok and type(datos) == "table" then
			etapa.Value = math.clamp(datos.Etapa or 1, 1, NUM_ETAPAS)
			monedas.Value = datos.Monedas or 0
			victorias.Value = datos.Victorias or 0
		end
	end
	ls.Parent = jugador

	local function colocar(personaje)
		local raiz = personaje:WaitForChild("HumanoidRootPart", 5)
		if not raiz then return end
		task.wait(0.1)
		local cp = checkpoints[etapa.Value] or checkpoints[1]
		personaje:PivotTo(cp.CFrame + Vector3.new(0, 4, 0))
	end
	jugador.CharacterAdded:Connect(colocar)
	if jugador.Character then
		task.spawn(colocar, jugador.Character)
	end

	task.delay(2, function()
		avisar(jugador, "¡Llega a la meta sin tocar la lava!", Color3.fromRGB(255, 160, 60))
	end)
end

Players.PlayerAdded:Connect(alEntrar)
for _, j in ipairs(Players:GetPlayers()) do
	task.spawn(alEntrar, j)
end

Players.PlayerRemoving:Connect(function(jugador)
	guardar(jugador)
	avisoToken[jugador] = nil
end)

game:BindToClose(function()
	for _, j in ipairs(Players:GetPlayers()) do
		guardar(j)
	end
end)

print("[Obby Arcoíris] ¡Mapa construido! " .. NUM_ETAPAS .. " etapas listas.")
