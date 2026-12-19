import {
  CreationOptional,
  DataTypes,
  ForeignKey,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
} from 'sequelize';
import { sequelize } from './sequelize.js';

export class Lineage extends Model<
  InferAttributes<Lineage, { omit: 'currentChampion' | 'generations' }>,
  InferCreationAttributes<Lineage, { omit: 'currentChampion' | 'generations' }>
> {
  declare id: CreationOptional<string>;
  declare currentChampionGenId: CreationOptional<ForeignKey<Generation['id']> | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare currentChampion?: NonAttribute<Generation | null>;
  declare generations?: NonAttribute<Generation[]>;
}

export class Generation extends Model<
  InferAttributes<Generation, { omit: 'lineage' }>,
  InferCreationAttributes<Generation, { omit: 'lineage' }>
> {
  declare id: CreationOptional<string>;
  declare lineageId: ForeignKey<Lineage['id']>;
  declare genNumber: CreationOptional<number>;
  declare title: string;
  declare repoUrl: string;
  declare demoUrl: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare lineage?: NonAttribute<Lineage>;
}

Lineage.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    currentChampionGenId: {
      type: DataTypes.UUID,
      allowNull: true,
      defaultValue: null,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'lineages',
    modelName: 'Lineage',
    underscored: true,
    timestamps: true,
  },
);

Generation.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    lineageId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'lineages',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    genNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
      },
    },
    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: {
        len: [2, 120],
      },
    },
    repoUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    demoUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'generations',
    modelName: 'Generation',
    underscored: true,
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['lineage_id', 'gen_number'],
        name: 'generations_lineage_id_gen_number_key',
      },
    ],
  },
);

Lineage.hasMany(Generation, {
  as: 'generations',
  foreignKey: {
    name: 'lineageId',
    allowNull: false,
  },
  onDelete: 'CASCADE',
});

Generation.belongsTo(Lineage, {
  as: 'lineage',
  foreignKey: {
    name: 'lineageId',
    allowNull: false,
  },
  onDelete: 'CASCADE',
});

// constraints: false avoids a Sequelize topological-sort cycle during sync();
// the actual FK constraint is enforced below in syncDatabase().
Lineage.belongsTo(Generation, {
  as: 'currentChampion',
  foreignKey: {
    name: 'currentChampionGenId',
    allowNull: true,
  },
  constraints: false,
});

/**
 * Walking-skeleton schema sync (Issue 1 only; replaced by Umzug migrations in Issue 2).
 * Adds the circular FK lineages.current_champion_gen_id -> generations.id after both tables exist.
 */
export async function syncDatabase(): Promise<void> {
  await sequelize.sync();
  await sequelize.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'lineages_current_champion_gen_id_fkey'
      ) THEN
        ALTER TABLE lineages
        ADD CONSTRAINT lineages_current_champion_gen_id_fkey
        FOREIGN KEY (current_champion_gen_id)
        REFERENCES generations(id)
        ON DELETE SET NULL;
      END IF;
    END $$;
  `);
}
