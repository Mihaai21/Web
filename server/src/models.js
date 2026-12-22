import {Sequelize, DataTypes} from 'sequelize';

export const sequelize = new Sequelize(
    {
        dialect: 'sqlite',
        storage: process.env.DB_FILE ?? 'database.sqlite',
        logging: false
    }
);

export const  User = sequelize.define('User', {
    email: {type: DataTypes.STRING, allowNull: false, unique: true},
    passwordhash: {type: DataTypes.STRING, allowNull: false},
    role:{
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'analyst',
        validate: {
            isIn: [['analyst', 'admin']]
        },
        
    }});

    export const Dataset = sequelize.define('Dataset', {
    name: {type: DataTypes.STRING, allowNull: false, unique: true},
    description: {type: DataTypes.TEXT},
    published :{
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
});

export const Record = sequelize.define('Record', {
    date: {type: DataTypes.DATEONLY, allowNull: false},
    region:{type: DataTypes.STRING, allowNull: false},
    category:{type: DataTypes.STRING, allowNull: false},
    product:{type: DataTypes.STRING, allowNull: false},
    quantity:{type: DataTypes.INTEGER, allowNull: false, validate: {min: 1}},
    unitPrice:{type: DataTypes.FLOAT, allowNull: false},
    amount:{type: DataTypes.FLOAT, allowNull: false},},
     {
    timestamps: false,
    indexes: [
      { name: 'idx_records_data', fields: ['DatasetId', 'date'] },
      { name: 'idx_records_suma', fields: ['DatasetId', 'amount'] },
      { name: 'idx_records_filtre', fields: ['DatasetId', 'region', 'category', 'date'] },
            { name: 'idx_records_totaluri', fields: ['DatasetId', 'region', 'category', 'date', 'amount'] },
    ],
});

   export const Analysis = sequelize.define('Analysis', {
  name: { type: DataTypes.STRING, allowNull: false },
  config: { type: DataTypes.JSON, allowNull: false },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'draft',
    validate: { isIn: [['draft', 'submitted', 'approved', 'rejected']] },
  },
}, {
  indexes: [{ unique: true, fields: ['UserId', 'name'] }],
});
    Dataset.hasMany(Record);
    Record.belongsTo(Dataset);
    Dataset.hasMany(Analysis);
    Analysis.belongsTo(Dataset);
    User.hasMany(Analysis);
    Analysis.belongsTo(User);