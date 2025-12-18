using HospitalSystem.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens; 
using System.Text; 
var builder = WebApplication.CreateBuilder(args);

// --- 1. Add services to the container ---

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


// Register the Database Context with SQLite
builder.Services.AddDbContext<HospitalDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

//Add Authentication Service
// 1. Retrieve the key safely
var keyString = builder.Configuration["Jwt:TokenKey"];

// Safety Check: If the key is missing, stop the app immediately with a clear error
if (string.IsNullOrEmpty(keyString))
{
    throw new Exception("CRITICAL ERROR: 'TokenKey' is missing in appsettings.json. Please add it!");
}

// 2. Configure Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(keyString)),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });
// Allow Frontend (Phase 4) to access Backend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy => policy.WithOrigins("http://localhost:5173") // Vite default port
                        .AllowAnyMethod()
                        .AllowAnyHeader());
});
var app = builder.Build();

// --- 2. Configure the HTTP request pipeline ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseCors("AllowReactApp");
app.UseAuthorization();

app.MapControllers();

app.Run();
