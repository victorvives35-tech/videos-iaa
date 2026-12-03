--[[
	🗿 PUENTE DE ESTATUAS
	---------------------
	Cruza el abismo... ¡sobre los cuerpos de piedra de tus amigos!

	Debajo del abismo hay una NIEBLA PETRIFICADORA. Quien cae en ella se convierte
	en una estatua de piedra con su pose exacta, sus accesorios y su nombre.
	Las estatuas llevan una losa en la cabeza que sirve de plataforma para los demás.
	Fallar no es perder: ¡cada caída construye el puente!

	  • Las estatuas se agrietan y se rompen a los 2 minutos (el puente cambia sin parar).
	  • Algunas estatuas salen especiales: 🧊 Hielo (resbala), 🍮 Gelatina (rebota)
	    y ✨ Oro (rarísima, solo para presumir).
	  • Marcador: Cruces (veces que llegaste a la meta), Pisado (veces que alguien
	    usó tus estatuas) y Estatuas (cuántas veces te sacrificaste).

	CÓMO USARLO:
	  1. Roblox Studio (Windows o Mac) > nuevo juego con la plantilla "Baseplate".
	  2. Explorador > clic derecho en ServerScriptService > Insert Object > Script.
	  3. Borra lo que tenga y pega TODO este archivo.
	  4. Pulsa Play (mejor aún: pestaña Test > Clients and Servers con 2-3 jugadores).
]]

------------------------------------------------------------------------
-- SERVICIOS Y AJUSTES
------------------------------------------------------------------------
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local DataStoreService = game:GetService("DataStoreService")
local Debris = game:GetService("Debris")
local Lighting = game:GetService("Lighting")

local AJUSTES = {
	Altura = 60,             -- altura del suelo del lobby
	LargoAbismo = 150,       -- distancia entre el lobby y la meta
	SegundosRespawn = 3,     -- espera antes de volver a aparecer tras petrificarte
	VidaEstatua = 120,       -- segundos que dura una estatua
	AvisoGrietas = 100,      -- segundo en que empieza a agrietarse
	MaxPorJugador = 3,       -- estatuas vivas por jugador (la más vieja se rompe)
	MaxTotal = 60,           -- estatuas vivas en todo el servidor
	FuerzaGelatina = 75,     -- impulso hacia arriba de las estatuas de gelatina
	NombreDataStore = "PuenteDeEstatuas_v1",
}

-- Tipos de estatua (peso = probabilidad relativa)
local TIPOS = {
	{ nombre = "Piedra",   peso = 72, material = Enum.Material.Slate, color = Color3.fromRGB(140, 140, 135) },
	{ nombre = "Hielo",    peso = 12, material = Enum.Material.Ice,   color = Color3.fromRGB(170, 220, 255), etiqueta = "🧊 Hielo" },
	{ nombre = "Gelatina", peso = 12, material = Enum.Material.Glass, color = Color3.fromRGB(255, 110, 190), etiqueta = "🍮 Gelatina" },
	{ nombre = "Oro",      peso = 4,  material = Enum.Material.Foil,  color = Color3.fromRGB(255, 200, 40),  etiqueta = "✨ ¡ORO! ✨" },
}

local Y0 = AJUSTES.Altura
local L = AJUSTES.LargoAbismo
local NIEBLA = Y0 - 5.5 -- si tus pies bajan de aquí, te petrificas

------------------------------------------------------------------------
-- UTILIDADES
------------------------------------------------------------------------
local mapa = Instance.new("Folder")
mapa.Name = "PuenteDeEstatuas"
mapa.Parent = workspace

local carpetaEstatuas = Instance.new("Folder")
carpetaEstatuas.Name = "Estatuas"
carpetaEstatuas.Parent = workspace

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

local function etiqueta(parte, texto, color, altura, distancia)
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(240, 50)
	bb.StudsOffset = Vector3.new(0, altura or 4, 0)
	bb.MaxDistance = distancia or 120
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

local function infoDe(hit)
	local modelo = hit:FindFirstAncestorOfClass("Model")
	if not modelo then return nil end
	local hum = modelo:FindFirstChildOfClass("Humanoid")
	if not hum then return nil end
	return hum, modelo, Players:GetPlayerFromCharacter(modelo)
end

local function elegirTipo()
	local total = 0
	for _, t in ipairs(TIPOS) do total += t.peso end
	local r = math.random() * total
	for _, t in ipairs(TIPOS) do
		r -= t.peso
		if r <= 0 then return t end
	end
	return TIPOS[1]
end

------------------------------------------------------------------------
-- MENSAJES EN PANTALLA
------------------------------------------------------------------------
local avisoToken = {}

local function avisar(jugador, texto, color)
	local gui = jugador:FindFirstChild("PlayerGui")
	if not gui then return end
	local pantalla = gui:FindFirstChild("EstatuasUI")
	if not pantalla then
		pantalla = Instance.new("ScreenGui")
		pantalla.Name = "EstatuasUI"
		pantalla.ResetOnSpawn = false
		local tl = Instance.new("TextLabel")
		tl.Name = "Aviso"
		tl.AnchorPoint = Vector2.new(0.5, 0)
		tl.Position = UDim2.fromScale(0.5, 0.12)
		tl.Size = UDim2.fromScale(0.7, 0.08)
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
	task.delay(3, function()
		if avisoToken[jugador] == token then
			tl.Visible = false
		end
	end)
end

local function avisarATodos(texto, color)
	for _, j in ipairs(Players:GetPlayers()) do
		avisar(j, texto, color)
	end
end

------------------------------------------------------------------------
-- DATOS (marcador + guardado)
------------------------------------------------------------------------
local store
do
	local ok, resultado = pcall(function()
		return DataStoreService:GetDataStore(AJUSTES.NombreDataStore)
	end)
	if ok then
		store = resultado
	else
		warn("[Estatuas] DataStore no disponible: no se guardará el progreso.")
	end
end

local function stat(jugador, nombre)
	local ls = jugador:FindFirstChild("leaderstats")
	return ls and ls:FindFirstChild(nombre)
end

local function guardar(jugador)
	if not store or not jugador:FindFirstChild("leaderstats") then return end
	local datos = {
		Cruces = stat(jugador, "Cruces").Value,
		Pisado = stat(jugador, "Pisado").Value,
		Estatuas = stat(jugador, "Estatuas").Value,
	}
	local ok, err = pcall(function()
		store:SetAsync("jugador_" .. jugador.UserId, datos)
	end)
	if not ok then
		warn("[Estatuas] Error guardando a " .. jugador.Name .. ": " .. tostring(err))
	end
end

------------------------------------------------------------------------
-- AMBIENTE
------------------------------------------------------------------------
Lighting.ClockTime = 17.8
local atmosfera = Lighting:FindFirstChildOfClass("Atmosphere") or Instance.new("Atmosphere")
atmosfera.Density = 0.35
atmosfera.Color = Color3.fromRGB(200, 170, 230)
atmosfera.Decay = Color3.fromRGB(110, 80, 150)
atmosfera.Glare = 0.3
atmosfera.Haze = 1.5
atmosfera.Parent = Lighting

for _, obj in ipairs(workspace:GetDescendants()) do
	if obj:IsA("SpawnLocation") then
		obj.Enabled = false
	end
end

------------------------------------------------------------------------
-- MAPA
------------------------------------------------------------------------
-- Lobby
crearParte({
	Name = "Lobby",
	Size = Vector3.new(60, 4, 60),
	Position = Vector3.new(0, Y0 - 2, -30),
	Color = Color3.fromRGB(120, 110, 140),
	Material = Enum.Material.Cobblestone,
})

local inicio = Instance.new("SpawnLocation")
inicio.Name = "Inicio"
inicio.Anchored = true
inicio.Size = Vector3.new(10, 0.4, 10)
inicio.Position = Vector3.new(0, Y0 + 0.2, -42)
inicio.Color = Color3.fromRGB(180, 140, 255)
inicio.Material = Enum.Material.Neon
inicio.Duration = 0
inicio.Parent = mapa

-- Cartel con instrucciones
do
	local cartel = crearParte({
		Name = "Cartel",
		Size = Vector3.new(44, 14, 1),
		Position = Vector3.new(0, Y0 + 9, -59),
		Color = Color3.fromRGB(40, 30, 55),
		Material = Enum.Material.Slate,
	})
	local sg = Instance.new("SurfaceGui")
	sg.Face = Enum.NormalId.Back -- mira hacia el lobby
	sg.PixelsPerStud = 25
	sg.Parent = cartel
	local tl = Instance.new("TextLabel")
	tl.Size = UDim2.fromScale(1, 1)
	tl.BackgroundTransparency = 1
	tl.Font = Enum.Font.FredokaOne
	tl.TextScaled = true
	tl.TextColor3 = Color3.new(1, 1, 1)
	tl.Text = "🗿 PUENTE DE ESTATUAS 🗿\n\nSi caes en la niebla te conviertes en piedra.\n¡Tus amigos saltarán sobre ti para llegar a la meta!"
	tl.Parent = sg
end

-- Rocas flotantes (puntos de apoyo; los huecos entre ellas NO se pueden saltar)
local function roca(z, x)
	local r = crearParte({
		Name = "Roca",
		Size = Vector3.new(7, 3, 7),
		Position = Vector3.new(x, Y0 - 1.5, z),
		Color = Color3.fromRGB(110, 95, 85),
		Material = Enum.Material.Rock,
	})
	local fase = z
	local base = r.Position
	RunService.Heartbeat:Connect(function()
		r.Position = base + Vector3.new(0, math.sin(time() * 0.8 + fase) * 0.4, 0)
	end)
end
roca(L * 0.25, 7)
roca(L * 0.52, -8)
roca(L * 0.78, 5)

-- Niebla petrificadora
crearParte({
	Name = "Niebla",
	Size = Vector3.new(800, 1, 1000),
	Position = Vector3.new(0, NIEBLA - 0.5, L / 2),
	Color = Color3.fromRGB(190, 140, 255),
	Material = Enum.Material.Neon,
	Transparency = 0.7,
	CanCollide = false,
	CanTouch = false,
	CanQuery = false,
})

-- Meta
local meta
do
	crearParte({
		Name = "IslaMeta",
		Size = Vector3.new(50, 4, 50),
		Position = Vector3.new(0, Y0 - 2, L + 25),
		Color = Color3.fromRGB(90, 160, 90),
		Material = Enum.Material.Grass,
	})
	meta = crearParte({
		Name = "Meta",
		Size = Vector3.new(14, 0.4, 14),
		Position = Vector3.new(0, Y0 + 0.2, L + 22),
		Color = Color3.fromRGB(255, 220, 80),
		Material = Enum.Material.Neon,
	})
	etiqueta(meta, "🏁 META 🏁", Color3.fromRGB(255, 230, 90), 10, 400)
	crearParte({
		Name = "Mastil",
		Size = Vector3.new(0.6, 16, 0.6),
		Position = Vector3.new(0, Y0 + 8, L + 34),
		Color = Color3.fromRGB(230, 230, 230),
		Material = Enum.Material.Metal,
	})
	crearParte({
		Name = "Bandera",
		Size = Vector3.new(6, 4, 0.2),
		Position = Vector3.new(3.3, Y0 + 14, L + 34),
		Color = Color3.fromRGB(255, 60, 60),
		Material = Enum.Material.Fabric,
	})
end

------------------------------------------------------------------------
-- ESTATUAS
------------------------------------------------------------------------
local estatuas = {} -- { modelo, dueno (UserId), nacio, rota, agrietada, etiqueta }

local function romper(e)
	if e.rota then return end
	e.rota = true
	local i = table.find(estatuas, e)
	if i then table.remove(estatuas, i) end
	if not e.modelo.Parent then return end
	for _, d in ipairs(e.modelo:GetDescendants()) do
		if d:IsA("BasePart") then
			d.CanCollide = false
			d.Anchored = false
			d.AssemblyLinearVelocity = Vector3.new(math.random(-15, 15), math.random(5, 20), math.random(-15, 15))
		end
	end
	Debris:AddItem(e.modelo, 4)
end

local function respetarLimites(userId)
	local delJugador = {}
	for _, e in ipairs(estatuas) do
		if e.dueno == userId then table.insert(delJugador, e) end
	end
	while #delJugador > AJUSTES.MaxPorJugador do
		romper(table.remove(delJugador, 1))
	end
	while #estatuas > AJUSTES.MaxTotal do
		romper(estatuas[1])
	end
end

local function petrificar(jugador, char)
	char:SetAttribute("Petrificado", true)
	local tipo = elegirTipo()
	jugador.Character = nil

	-- 1) Guardar la posición exacta de cada pieza (¡la pose!)
	local posiciones = {}
	for _, d in ipairs(char:GetDescendants()) do
		if d:IsA("BasePart") then
			posiciones[d] = d.CFrame
		end
	end

	-- 2) Quitar articulaciones, scripts, ropa y todo lo que no sea "piedra"
	for _, d in ipairs(char:GetDescendants()) do
		if d:IsA("JointInstance") or d:IsA("WeldConstraint") or d:IsA("Constraint")
			or d:IsA("LuaSourceContainer") or d:IsA("Clothing") or d:IsA("ShirtGraphic")
			or d:IsA("Sound") or d:IsA("Tool") or d:IsA("ForceField")
			or d:IsA("BodyColors") or d:IsA("SurfaceAppearance") then
			d:Destroy()
		elseif d:IsA("SpecialMesh") then
			d.TextureId = ""
		end
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if hum then hum:Destroy() end

	-- 3) Congelar cada pieza en su sitio y convertirla en el material elegido
	for parte, cf in pairs(posiciones) do
		if parte:IsDescendantOf(char) then
			parte.Anchored = true
			parte.CFrame = cf
			parte.AssemblyLinearVelocity = Vector3.zero
			parte.AssemblyAngularVelocity = Vector3.zero
			if parte.Name == "HumanoidRootPart" then
				parte.Transparency = 1
				parte.CanCollide = false
			else
				parte.CanCollide = true
				parte.Material = tipo.material
				parte.Color = tipo.color
				if tipo.nombre == "Gelatina" then
					parte.Transparency = 0.3
				end
				if parte:IsA("MeshPart") then
					pcall(function() parte.TextureID = "" end)
				end
			end
		end
	end

	char.Name = "Estatua de " .. jugador.DisplayName
	char.Parent = carpetaEstatuas

	-- 4) Losa encima de la cabeza: la plataforma donde se pisa
	local cf, tam = char:GetBoundingBox()
	local cima = cf.Position.Y + tam.Y / 2
	local losa = crearParte({
		Name = "Losa",
		Size = Vector3.new(5, 0.5, 5),
		Position = Vector3.new(cf.Position.X, cima + 0.25, cf.Position.Z),
		Color = tipo.color:Lerp(Color3.new(0, 0, 0), 0.15),
		Material = tipo.material,
		Transparency = tipo.nombre == "Gelatina" and 0.3 or 0,
		Parent = char,
	})
	if tipo.nombre == "Hielo" then
		-- casi sin fricción: ¡resbala!
		losa.CustomPhysicalProperties = PhysicalProperties.new(0.9, 0, 0, 100, 1)
	end

	local texto = "🗿 " .. jugador.DisplayName
	if tipo.etiqueta then
		texto = texto .. "\n" .. tipo.etiqueta
	end
	local tl = etiqueta(losa, texto, tipo.color:Lerp(Color3.new(1, 1, 1), 0.4), 3, 70)

	-- Efecto de "¡PUF!" al petrificarse
	local polvo = Instance.new("ParticleEmitter")
	polvo.Rate = 0
	polvo.Lifetime = NumberRange.new(0.6, 1.2)
	polvo.Speed = NumberRange.new(6, 12)
	polvo.SpreadAngle = Vector2.new(180, 180)
	polvo.Size = NumberSequence.new(1.2, 0)
	polvo.Color = ColorSequence.new(tipo.color)
	polvo.Parent = losa
	polvo:Emit(40)

	local e = {
		modelo = char,
		dueno = jugador.UserId,
		nacio = time(),
		etiqueta = tl,
		pisadores = {},
	}
	table.insert(estatuas, e)

	-- 5) Cuando otro jugador pisa la losa: punto para el dueño
	local rebote = {}
	losa.Touched:Connect(function(hit)
		local h, modelo, pisador = infoDe(hit)
		if not pisador or h.Health <= 0 then return end

		if tipo.nombre == "Gelatina" and not rebote[modelo] then
			local raiz = modelo:FindFirstChild("HumanoidRootPart")
			if raiz then
				rebote[modelo] = true
				local v = raiz.AssemblyLinearVelocity
				raiz.AssemblyLinearVelocity = Vector3.new(v.X, AJUSTES.FuerzaGelatina, v.Z)
				task.delay(0.6, function() rebote[modelo] = nil end)
			end
		end

		if pisador.UserId ~= e.dueno and not e.pisadores[pisador] then
			e.pisadores[pisador] = true
			local dueno = Players:GetPlayerByUserId(e.dueno)
			if dueno then
				local pisado = stat(dueno, "Pisado")
				if pisado then pisado.Value += 1 end
				avisar(dueno, "👣 ¡" .. pisador.DisplayName .. " saltó sobre tu estatua!", Color3.fromRGB(180, 255, 180))
			end
		end
	end)

	-- Marcador y mensajes
	local estatuasStat = stat(jugador, "Estatuas")
	if estatuasStat then estatuasStat.Value += 1 end
	if tipo.nombre == "Oro" then
		avisarATodos("✨ ¡" .. jugador.DisplayName .. " se ha convertido en una ESTATUA DE ORO! ✨", tipo.color)
	else
		avisar(jugador, "🗿 ¡Te has convertido en " .. tipo.nombre:lower() .. "! Ahora eres parte del puente", tipo.color)
	end

	respetarLimites(jugador.UserId)

	task.delay(AJUSTES.SegundosRespawn, function()
		if jugador.Parent then
			jugador:LoadCharacter()
		end
	end)
end

-- Comprueba cada frame quién ha tocado la niebla
RunService.Heartbeat:Connect(function()
	for _, jugador in ipairs(Players:GetPlayers()) do
		local char = jugador.Character
		if char and not char:GetAttribute("Petrificado") then
			local hum = char:FindFirstChildOfClass("Humanoid")
			local raiz = char:FindFirstChild("HumanoidRootPart")
			if hum and raiz and hum.Health > 0 then
				local pies = raiz.Position.Y - raiz.Size.Y / 2 - hum.HipHeight
				if pies <= NIEBLA then
					petrificar(jugador, char)
				end
			end
		end
	end
end)

-- Envejecimiento: grietas y derrumbe
task.spawn(function()
	while true do
		task.wait(1)
		local ahora = time()
		for _, e in ipairs(table.clone(estatuas)) do
			local edad = ahora - e.nacio
			if edad >= AJUSTES.VidaEstatua then
				romper(e)
			elseif edad >= AJUSTES.AvisoGrietas and not e.agrietada then
				e.agrietada = true
				for _, d in ipairs(e.modelo:GetDescendants()) do
					if d:IsA("BasePart") and d.Transparency < 1 then
						d.Color = d.Color:Lerp(Color3.new(0, 0, 0), 0.4)
					end
				end
				if e.etiqueta then
					e.etiqueta.Text = e.etiqueta.Text .. "\n💥 ¡Se rompe!"
					e.etiqueta.TextColor3 = Color3.fromRGB(255, 120, 90)
				end
			end
		end
	end
end)

------------------------------------------------------------------------
-- META
------------------------------------------------------------------------
local ganando = {}
meta.Touched:Connect(function(hit)
	local hum, _, jugador = infoDe(hit)
	if not jugador or hum.Health <= 0 or ganando[jugador] then return end
	ganando[jugador] = true
	local cruces = stat(jugador, "Cruces")
	if cruces then cruces.Value += 1 end
	avisarATodos("🏁 ¡" .. jugador.DisplayName .. " cruzó el abismo gracias a "
		.. #estatuas .. " estatuas! 🏁", Color3.fromRGB(255, 230, 90))
	guardar(jugador)
	task.wait(4)
	if jugador.Parent then
		jugador:LoadCharacter()
	end
	ganando[jugador] = nil
end)

------------------------------------------------------------------------
-- JUGADORES
------------------------------------------------------------------------
local function alEntrar(jugador)
	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	for _, nombre in ipairs({ "Cruces", "Pisado", "Estatuas" }) do
		local v = Instance.new("IntValue")
		v.Name = nombre
		v.Parent = ls
	end
	if store then
		local ok, datos = pcall(function()
			return store:GetAsync("jugador_" .. jugador.UserId)
		end)
		if ok and type(datos) == "table" then
			ls.Cruces.Value = datos.Cruces or 0
			ls.Pisado.Value = datos.Pisado or 0
			ls.Estatuas.Value = datos.Estatuas or 0
		end
	end
	ls.Parent = jugador

	task.delay(3, function()
		avisar(jugador, "Cruza el abismo... ¡o conviértete en parte del puente! 🗿", Color3.fromRGB(210, 180, 255))
	end)
end

Players.PlayerAdded:Connect(alEntrar)
for _, j in ipairs(Players:GetPlayers()) do
	task.spawn(alEntrar, j)
end

Players.PlayerRemoving:Connect(function(jugador)
	guardar(jugador)
	avisoToken[jugador] = nil
	ganando[jugador] = nil
end)

game:BindToClose(function()
	for _, j in ipairs(Players:GetPlayers()) do
		guardar(j)
	end
end)

print("[Puente de Estatuas] ¡Listo! Abismo de " .. L .. " studs preparado.")
